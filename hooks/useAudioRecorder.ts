"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AUDIO_MIME_TYPES,
  MAX_RECORDING_SECONDS,
  RECORDING_STOP_BYTES,
} from "@/lib/audio";

export type RecorderStatus =
  | "idle"
  | "requesting"
  | "recording"
  | "paused"
  | "stopping"
  | "finished"
  | "error";
/** microphone: in-person meetings. system: an online call's tab or screen audio, plus the mic. */
export type CaptureMode = "microphone" | "system";

/** Whether this browser can capture another tab's or the system's audio (desktop Chrome/Edge). */
export function canCaptureSystemAudio() {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getDisplayMedia === "function" &&
    typeof AudioContext !== "undefined" &&
    window.matchMedia?.("(pointer: fine)").matches === true
  );
}

// Asks for the call's tab or screen with its audio, adds the microphone when
// it is available, and mixes both into the single track that gets recorded.
async function openSystemAudio() {
  const display = await navigator.mediaDevices.getDisplayMedia({
    // Browsers only share audio alongside video; the video is never recorded.
    video: true,
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
    // Chromium hints: offer the "share audio" option and hide this tab.
    systemAudio: "include",
    selfBrowserSurface: "exclude",
  } as DisplayMediaStreamOptions);
  if (!display.getAudioTracks().length) {
    display.getTracks().forEach((track) => track.stop());
    throw Object.assign(new Error("NO_SHARED_AUDIO"), {
      name: "NoSharedAudioError",
    });
  }
  const mic = await navigator.mediaDevices
    .getUserMedia({ audio: true })
    .catch(() => null);
  const context = new AudioContext();
  await context.resume().catch(() => {});
  const output = context.createMediaStreamDestination();
  for (const source of [display, mic])
    if (source)
      context
        .createMediaStreamSource(new MediaStream(source.getAudioTracks()))
        .connect(output);
  return {
    media: output.stream,
    sources: mic ? [display, mic] : [display],
    context,
    withMic: mic !== null,
  };
}

const errorMessages: Record<CaptureMode, Record<string, string>> = {
  microphone: {
    NotAllowedError:
      "No tenemos permiso para usar el micrófono. Habilitalo en tu navegador y volvé a intentar.",
    NotFoundError:
      "No encontramos un micrófono. Conectá uno y volvé a intentar.",
    NotReadableError:
      "No pudimos acceder al micrófono. Revisá si otra aplicación lo está usando.",
    default:
      "No pudimos iniciar una grabación compatible. Revisá el micrófono o probá con otro navegador.",
  },
  system: {
    NotAllowedError:
      "No se compartió ninguna pestaña ni pantalla. Volvé a intentar y elegí la de la videollamada.",
    NoSharedAudioError:
      "Lo que elegiste no comparte audio. Volvé a intentar y activá «Compartir audio de la pestaña» (o «Compartir audio del sistema» si elegís la pantalla completa).",
    NotSupportedError:
      "Tu navegador no permite grabar el audio de otra pestaña. Usá Chrome o Edge en una computadora.",
    default:
      "No pudimos grabar el audio de la llamada. Volvé a intentar o usá Chrome o Edge en una computadora.",
  },
};

export function useAudioRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [bytes, setBytes] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<CaptureMode>("microphone");
  const modeRef = useRef<CaptureMode>("microphone");
  const recorder = useRef<MediaRecorder | null>(null);
  // Every captured stream (mic, shared tab/screen) and the mixer, if any.
  const streams = useRef<MediaStream[]>([]);
  const mixer = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const generation = useRef(0);
  const busy = useRef(false);
  const accumulated = useRef(0);
  const started = useRef(0);
  const stopTracks = useCallback(() => {
    streams.current.forEach((stream) =>
      stream.getTracks().forEach((track) => track.stop()),
    );
    streams.current = [];
    void mixer.current?.close().catch(() => {});
    mixer.current = null;
  }, []);
  const clearTimer = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);
  const elapsed = useCallback(
    () =>
      accumulated.current +
      (recorder.current?.state === "recording"
        ? performance.now() - started.current
        : 0),
    [],
  );
  const finish = useCallback(() => {
    const current = recorder.current;
    if (!current || current.state === "inactive") return;
    const finalTime = elapsed();
    accumulated.current = finalTime;
    setSeconds(Math.floor(finalTime / 1000));
    clearTimer();
    setStatus("stopping");
    current.stop();
    stopTracks();
  }, [clearTimer, elapsed, stopTracks]);
  const discard = useCallback(() => {
    // A new generation makes the pending onstop/ondataavailable ignore this take.
    generation.current++;
    clearTimer();
    if (recorder.current && recorder.current.state !== "inactive")
      recorder.current.stop();
    stopTracks();
    busy.current = false;
    accumulated.current = 0;
    setSeconds(0);
    setBytes(0);
    setBlob(null);
    setError(null);
    setNotice(null);
    setStatus("idle");
  }, [clearTimer, stopTracks]);
  const cancelPermission = useCallback(() => {
    generation.current++;
    busy.current = false;
    setStatus("idle");
    setError(null);
  }, []);
  const start = useCallback(
    async (requested?: CaptureMode) => {
      if (busy.current) return;
      // Retries (e.g. a click handler passing an event) reuse the last mode.
      const captureMode =
        requested === "microphone" || requested === "system"
          ? requested
          : modeRef.current;
      modeRef.current = captureMode;
      setMode(captureMode);
      busy.current = true;
      const requestId = ++generation.current;
      setError(null);
      setNotice(null);
      setBlob(null);
      setSeconds(0);
      setBytes(0);
      accumulated.current = 0;
      if (
        typeof MediaRecorder === "undefined" ||
        (captureMode === "system"
          ? !canCaptureSystemAudio()
          : !navigator.mediaDevices?.getUserMedia)
      ) {
        busy.current = false;
        setStatus("error");
        setError(
          captureMode === "system"
            ? errorMessages.system.NotSupportedError
            : "Tu navegador no permite grabar aquí. Abrí la aplicación en HTTPS o localhost con un navegador compatible.",
        );
        return;
      }
      setStatus("requesting");
      try {
        // getDisplayMedia needs the click that started this, so it goes first.
        const capture =
          captureMode === "system"
            ? await openSystemAudio()
            : await navigator.mediaDevices
                .getUserMedia({ audio: true })
                .then((media) => ({
                  media,
                  sources: [media],
                  context: null,
                  withMic: true,
                }));
        const { media, sources, context } = capture;
        if (requestId !== generation.current) {
          sources.forEach((source) =>
            source.getTracks().forEach((track) => track.stop()),
          );
          void context?.close().catch(() => {});
          return;
        }
        streams.current = sources;
        mixer.current = context;
        const mimeType = AUDIO_MIME_TYPES.find((type) =>
          MediaRecorder.isTypeSupported(type),
        );
        if (!mimeType) throw new Error("UNSUPPORTED_FORMAT");
        const current = new MediaRecorder(media, {
          mimeType,
          audioBitsPerSecond: 64_000,
        });
        recorder.current = current;
        const chunks: Blob[] = [];
        let total = 0;
        current.ondataavailable = (event) => {
          if (requestId !== generation.current || !event.data.size) return;
          chunks.push(event.data);
          total += event.data.size;
          setBytes(total);
          if (total >= RECORDING_STOP_BYTES && current.state !== "inactive") {
            setNotice(
              "La grabación llegó al límite de tamaño. Guardamos el audio disponible para que puedas procesarlo o descargarlo.",
            );
            finish();
          }
        };
        current.onstop = () => {
          clearTimer();
          stopTracks();
          if (requestId !== generation.current) return;
          busy.current = false;
          const audio = new Blob(chunks, {
            type: current.mimeType || mimeType,
          });
          if (!audio.size) {
            setError(
              captureMode === "system"
                ? "No se obtuvo audio de la llamada. Revisá que hayas activado «Compartir audio» e intentá de nuevo."
                : "No se obtuvo audio. Revisá el micrófono e intentá grabar nuevamente.",
            );
            setStatus("error");
            return;
          }
          setBlob(audio);
          setStatus("finished");
        };
        current.onerror = () => {
          setNotice(
            captureMode === "system"
              ? "La captura de la llamada tuvo un problema. Conservamos los fragmentos recibidos."
              : "El micrófono tuvo un problema. Conservamos los fragmentos recibidos.",
          );
          finish();
        };
        // The shared tab/screen ends when the user clicks "Dejar de compartir";
        // the mic (if any) only matters for in-person recordings.
        const watched =
          captureMode === "system"
            ? sources[0].getTracks()
            : media.getAudioTracks();
        watched.forEach((track) =>
          track.addEventListener("ended", () => {
            if (
              current.state !== "inactive" &&
              requestId === generation.current
            ) {
              setNotice(
                captureMode === "system"
                  ? "Se dejó de compartir la llamada. La grabación se finalizó con el audio disponible."
                  : "El micrófono se desconectó. La grabación se finalizó con el audio disponible.",
              );
              finish();
            }
          }),
        );
        current.start(1000);
        started.current = performance.now();
        setStatus("recording");
        if (!capture.withMic)
          setNotice(
            "No pudimos usar tu micrófono: se grabará solo el audio de la llamada.",
          );
        timer.current = setInterval(() => {
          const duration = Math.floor(elapsed() / 1000);
          setSeconds(duration);
          if (duration >= MAX_RECORDING_SECONDS) {
            setNotice(
              "Se alcanzó el máximo de 60 minutos. El audio está listo para procesar.",
            );
            finish();
          }
        }, 250);
      } catch (cause) {
        if (requestId !== generation.current) return;
        clearTimer();
        stopTracks();
        busy.current = false;
        setStatus("error");
        const name =
          typeof cause === "object" && cause !== null && "name" in cause
            ? String(cause.name)
            : "";
        const messages = errorMessages[captureMode];
        setError(messages[name] ?? messages.default);
      }
    },
    [clearTimer, elapsed, finish, stopTracks],
  );
  const pause = useCallback(() => {
    if (recorder.current?.state !== "recording") return;
    accumulated.current = elapsed();
    recorder.current.pause();
    setStatus("paused");
  }, [elapsed]);
  const resume = useCallback(() => {
    if (recorder.current?.state !== "paused") return;
    recorder.current.resume();
    started.current = performance.now();
    setStatus("recording");
  }, []);
  useEffect(
    () => () => {
      generation.current++;
      clearTimer();
      if (recorder.current && recorder.current.state !== "inactive")
        recorder.current.stop();
      stopTracks();
      busy.current = false;
    },
    [clearTimer, stopTracks],
  );
  return {
    mode,
    status,
    seconds,
    bytes,
    blob,
    error,
    notice,
    start,
    pause,
    resume,
    finish,
    discard,
    cancelPermission,
  };
}
export type AudioRecorderState = ReturnType<typeof useAudioRecorder>;
