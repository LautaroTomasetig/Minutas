import type { CSSProperties } from "react";
import type { RecorderStatus } from "@/hooks/useAudioRecorder";

// [left %, top %, height %, darker tone] — traced from the reference design.
const bars: [number, number, number, boolean?][] = [
  [6.9, 36.4, 9.1],
  [11.2, 55.7, 24.3],
  [15.6, 34.5, 35.2],
  [20.0, 36.4, 20.0],
  [24.4, 20.9, 24.1, true],
  [28.8, 30.9, 14.5],
  [33.1, 34.5, 7.7],
  [37.5, 30.9, 25.5],
  [41.9, 23.9, 13.9],
  [46.3, 3.4, 41.6, true],
  [46.3, 47.7, 25.0],
  [50.7, 47.7, 8.6],
  [55.0, 19.3, 15.2, true],
  [59.4, 62.5, 35.2],
  [63.8, 30.9, 6.8],
  [63.8, 47.7, 21.6],
  [68.2, 47.7, 35.5, true],
  [72.6, 20.9, 24.5],
  [77.0, 30.9, 25.5],
  [81.3, 34.5, 35.9],
  [85.7, 42.0, 14.3],
  [90.1, 42.0, 5.7],
];

export const recordingHints: Record<RecorderStatus, string> = {
  idle: "Cuando quieras, tocá el micrófono para empezar a grabar.",
  requesting: "Aceptá el permiso de micrófono en tu navegador.",
  recording: "Cada idea cuenta. Mantené esta pestaña abierta hasta terminar.",
  paused: "Tomate un momento. El micrófono está en pausa.",
  stopping: "Estamos guardando el audio.",
  finished:
    "Escuchá la grabación y seguí al próximo paso para crear la minuta.",
  error: "Revisá tu micrófono y volvé a intentar.",
};

export function RecordingWave({ status }: { status: RecorderStatus }) {
  return (
    <div className={`wave ${status}`} aria-hidden="true">
      {bars.map(([left, top, height, dark], i) => (
        <span
          key={i}
          className={dark ? "dark" : undefined}
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              height: `${height}%`,
              "--delay": `${-((i * 0.37) % 1.6).toFixed(2)}s`,
              "--duration": `${1.2 + (i % 5) * 0.18}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

// Same states for an online meeting: the audio comes from the shared call.
export const systemRecordingHints: Record<RecorderStatus, string> = {
  idle: "Cuando quieras, tocá el botón y elegí la pestaña de la videollamada.",
  requesting:
    "Elegí la pestaña de la videollamada y activá «Compartir audio de la pestaña».",
  recording:
    "Grabando la llamada y tu micrófono. No dejes de compartir hasta terminar.",
  paused: "Tomate un momento. La grabación de la llamada está en pausa.",
  stopping: "Estamos guardando el audio.",
  finished:
    "Escuchá la grabación y seguí al próximo paso para crear la minuta.",
  error: "Revisá que hayas compartido la llamada con audio y volvé a intentar.",
};
