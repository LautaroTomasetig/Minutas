import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canCaptureSystemAudio, useAudioRecorder } from "./useAudioRecorder";

function track(kind: "audio" | "video") {
  const listeners: Record<string, () => void> = {};
  return {
    kind,
    stop: vi.fn(),
    addEventListener: (type: string, listener: () => void) => {
      listeners[type] = listener;
    },
    end: () => listeners.ended?.(),
  };
}
type FakeTrack = ReturnType<typeof track>;
class FakeStream {
  constructor(public tracks: FakeTrack[] = []) {}
  getTracks = () => this.tracks;
  getAudioTracks = () => this.tracks.filter((t) => t.kind === "audio");
}
const mixed = new FakeStream([track("audio")]);
const recorded: unknown[] = [];
class Recorder {
  static isTypeSupported = () => true;
  state = "inactive";
  mimeType = "audio/webm";
  ondataavailable?: (event: { data: Blob }) => void;
  onstop?: () => void;
  constructor(stream: unknown) {
    recorded.push(stream);
  }
  start() {
    this.state = "recording";
  }
  stop() {
    this.state = "inactive";
    queueMicrotask(() => {
      this.ondataavailable?.({ data: new Blob(["call audio"]) });
      this.onstop?.();
    });
  }
}
const connect = vi.fn();
class Mixer {
  resume = () => Promise.resolve();
  close = vi.fn(() => Promise.resolve());
  createMediaStreamDestination = () => ({ stream: mixed });
  createMediaStreamSource = () => ({ connect });
}
let display: FakeStream;
let mic: FakeStream;
beforeEach(() => {
  recorded.length = 0;
  connect.mockClear();
  display = new FakeStream([track("video"), track("audio")]);
  mic = new FakeStream([track("audio")]);
  vi.stubGlobal("MediaRecorder", Recorder);
  vi.stubGlobal("MediaStream", FakeStream);
  vi.stubGlobal("AudioContext", Mixer);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query === "(pointer: fine)",
  }));
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: {
      getDisplayMedia: vi.fn(async () => display),
      getUserMedia: vi.fn(async () => mic),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("online meeting capture", () => {
  it("records the shared call mixed with the microphone", async () => {
    const { result } = renderHook(useAudioRecorder);
    await act(() => result.current.start("system"));
    expect(navigator.mediaDevices.getDisplayMedia).toHaveBeenCalledWith(
      expect.objectContaining({ video: true, audio: expect.any(Object) }),
    );
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({
      audio: true,
    });
    // Both the call and the mic feed the mixer; only the mix is recorded.
    expect(connect).toHaveBeenCalledTimes(2);
    expect(recorded).toEqual([mixed]);
    expect(result.current.status).toBe("recording");
    expect(result.current.mode).toBe("system");
    expect(result.current.notice).toBeNull();
  });
  it("asks to share audio when the chosen tab has none", async () => {
    display = new FakeStream([track("video")]);
    const { result } = renderHook(useAudioRecorder);
    await act(() => result.current.start("system"));
    expect(result.current.status).toBe("error");
    expect(result.current.error).toMatch(/Compartir audio/);
    expect(display.tracks[0].stop).toHaveBeenCalled();
  });
  it("explains a cancelled share picker", async () => {
    vi.mocked(navigator.mediaDevices.getDisplayMedia).mockRejectedValue(
      new DOMException("cancelled", "NotAllowedError"),
    );
    const { result } = renderHook(useAudioRecorder);
    await act(() => result.current.start("system"));
    expect(result.current.error).toMatch(/No se compartió ninguna pestaña/);
  });
  it("keeps recording the call when the microphone is unavailable", async () => {
    vi.mocked(navigator.mediaDevices.getUserMedia).mockRejectedValue(
      new DOMException("denied", "NotAllowedError"),
    );
    const { result } = renderHook(useAudioRecorder);
    await act(() => result.current.start("system"));
    expect(result.current.status).toBe("recording");
    expect(connect).toHaveBeenCalledTimes(1);
    expect(result.current.notice).toMatch(/solo el audio de la llamada/);
  });
  it("finishes with the audio so far when sharing stops", async () => {
    const { result } = renderHook(useAudioRecorder);
    await act(() => result.current.start("system"));
    act(() => display.tracks[0].end());
    await waitFor(() => expect(result.current.status).toBe("finished"));
    expect(result.current.blob?.size).toBeGreaterThan(0);
    expect(result.current.notice).toMatch(/Se dejó de compartir/);
    [...display.tracks, ...mic.tracks].forEach((t) =>
      expect(t.stop).toHaveBeenCalled(),
    );
  });
  it("is only offered on desktop browsers that can capture audio", () => {
    expect(canCaptureSystemAudio()).toBe(true);
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    expect(canCaptureSystemAudio()).toBe(false);
  });
});
