"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Mic,
  MonitorSpeaker,
  Pause,
  Play,
  Square,
  Trash2,
  Download,
  AlertCircle,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import type { AudioRecorderState } from "@/hooks/useAudioRecorder";
import { audioExtension, formatDuration } from "@/lib/audio";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function AudioRecorder({
  recorder,
  onProcess,
}: {
  recorder: AudioRecorderState;
  onProcess?: () => void;
}) {
  const [confirm, setConfirm] = useState<"finish" | "discard" | null>(null);
  const [url, setUrl] = useState("");
  const { status, blob, seconds } = recorder;
  useEffect(() => {
    if (!blob) return;
    const objectUrl = URL.createObjectURL(blob);
    // Synchronize a browser-owned resource, with revocation on replacement/unmount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);
  const labels = {
    idle: "Listo para comenzar",
    requesting: "Esperando permiso",
    recording: "Grabando",
    paused: "En pausa",
    stopping: "Finalizando audio",
    finished: "Grabación finalizada",
    error: "Revisá tu micrófono",
  };
  const startIcon =
    recorder.mode === "system" ? <MonitorSpeaker /> : <Mic />;
  const main = {
    idle: {
      label: "Comenzar grabación",
      icon: startIcon,
      run: () => void recorder.start(),
    },
    error: {
      label: "Reintentar micrófono",
      icon: startIcon,
      run: () => void recorder.start(),
    },
    requesting: {
      label: "Cancelar solicitud",
      icon: <LoaderCircle className="spin" />,
      run: recorder.cancelPermission,
    },
    recording: { label: "Pausar", icon: <Pause />, run: recorder.pause },
    paused: { label: "Reanudar", icon: <Play />, run: recorder.resume },
    stopping: {
      label: "Finalizando audio",
      icon: <LoaderCircle className="spin" />,
      run: undefined,
    },
  };
  const active = status === "recording" || status === "paused";
  return (
    <div className={`recorder ${status}`}>
      <p className="visually-hidden" role="status">
        {labels[status]}
      </p>
      <p
        className="timer"
        aria-label={`Tiempo grabado: ${formatDuration(seconds)}`}
      >
        {formatDuration(seconds)}
      </p>
      {recorder.error && (
        <div className="notice error" role="alert">
          <AlertCircle size={17} />
          {recorder.error}
        </div>
      )}
      {recorder.notice && (
        <div className="notice" role="status">
          <AlertCircle size={17} />
          {recorder.notice}
        </div>
      )}
      {status !== "finished" && (
        <div className="recorder-controls">
          {active && onProcess && (
            <button
              className="recorder-side discard"
              aria-label="Descartar grabación"
              title="Descartar grabación"
              onClick={() => setConfirm("discard")}
            >
              <Trash2 />
            </button>
          )}
          <span className="recorder-main-halo">
            <button
              className="recorder-main"
              aria-label={main[status].label}
              title={main[status].label}
              disabled={!main[status].run}
              onClick={main[status].run}
            >
              {main[status].icon}
            </button>
          </span>
          {active && (
            <button
              className="recorder-side stop"
              aria-label="Finalizar reunión"
              title="Finalizar reunión"
              onClick={() => setConfirm("finish")}
            >
              <Square fill="currentColor" />
            </button>
          )}
          {!active && <p className="recorder-caption">{main[status].label}</p>}
        </div>
      )}
      {status === "finished" && url && (
        <div className="audio-review">
          <audio controls src={url} aria-label="Escuchar grabación" />
          <div className="actions">
            <a
              href={url}
              download={`reunion.${audioExtension(blob!.type)}`}
              className="text-button"
            >
              <Download size={15} />
              Descargar audio
            </a>
            {onProcess && (
              <button
                className="text-button"
                onClick={() => setConfirm("discard")}
              >
                <RotateCcw size={15} />
                Grabar de nuevo
              </button>
            )}
          </div>
        </div>
      )}
      {status === "finished" && url && onProcess && (
        <div className="sticky-actions">
          <button className="button primary wide" onClick={onProcess}>
            Procesar reunión
            <ArrowRight size={18} />
          </button>
        </div>
      )}
      <div className="recorder-footnote">
        <span>
          {recorder.mode === "system"
            ? "Llamada + tu micrófono"
            : "Solo micrófono"}{" "}
          · Máximo 60 min
        </span>
        <span>{(recorder.bytes / 1_000_000).toFixed(1)} MB / 24 MB</span>
      </div>
      {confirm === "finish" && (
        <ConfirmDialog
          title="¿Finalizar la reunión?"
          description="Se detendrá la grabación y podrás revisar el audio antes de generar la minuta."
          confirmLabel="Sí, finalizar"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            setConfirm(null);
            recorder.finish();
          }}
        />
      )}
      {confirm === "discard" && (
        <ConfirmDialog
          title="¿Descartar la grabación?"
          description="Se borrará el audio grabado hasta ahora. Esta acción no se puede deshacer."
          confirmLabel="Sí, descartar"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            setConfirm(null);
            recorder.discard();
          }}
        />
      )}
    </div>
  );
}
