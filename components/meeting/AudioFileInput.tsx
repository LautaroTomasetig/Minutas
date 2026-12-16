"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Download, FileAudio, Upload } from "lucide-react";
import { MAX_AUDIO_BYTES } from "@/lib/audio";
import { audioMimeSchema } from "@/lib/schemas/audioUpload";

const extensionMime: Record<string, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  webm: "audio/webm",
};
export function AudioFileInput({
  file,
  onSelect,
  onProcess,
}: {
  file: File | null;
  onSelect?: (file: File | null) => void;
  onProcess?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  useEffect(() => {
    const nextUrl = file ? URL.createObjectURL(file) : "";
    // Synchronize the browser-owned preview and revoke it on replacement/unmount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(nextUrl);
    return () => {
      if (nextUrl) URL.revokeObjectURL(nextUrl);
    };
  }, [file]);
  function select(candidate: File | undefined) {
    if (!candidate) return;
    setError(null);
    if (!candidate.size || candidate.size > MAX_AUDIO_BYTES) {
      onSelect?.(null);
      setError(
        `El audio debe tener contenido y pesar hasta ${MAX_AUDIO_BYTES / 1_000_000} MB.`,
      );
      return;
    }
    let mime = candidate.type.split(";")[0].toLowerCase();
    // Some desktop browsers supply no MIME (or a generic MIME). Set metadata
    // from a supported extension; bytes are unchanged and the server validates magic bytes.
    if (!mime || mime === "application/octet-stream" || mime === "audio/m4a") {
      mime =
        extensionMime[candidate.name.split(".").pop()?.toLowerCase() ?? ""] ??
        "";
    }
    if (!audioMimeSchema.safeParse(mime).success) {
      onSelect?.(null);
      setError("Elegí un archivo MP3, WAV, M4A, MP4 o WebM.");
      return;
    }
    onSelect?.(
      candidate.type === mime
        ? candidate
        : new File([candidate], candidate.name, {
            type: mime,
            lastModified: candidate.lastModified,
          }),
    );
  }
  return (
    <div className={onSelect ? "audio-file" : "card recorder-card"}>
      {onSelect && (
        <div className={`dropzone${file ? " has-file" : ""}`}>
          <input
            id="meeting-audio-file"
            className="visually-hidden"
            type="file"
            accept={[
              ".mp3",
              ".wav",
              ".m4a",
              ".mp4",
              ".webm",
              ...audioMimeSchema.options,
            ].join(",")}
            aria-label="Seleccionar archivo de audio"
            aria-describedby="audio-file-help"
            aria-invalid={!!error}
            onChange={(event) => {
              select(event.currentTarget.files?.[0]);
            }}
          />
          <label htmlFor="meeting-audio-file">
            <span className="dropzone-icon">
              {file ? <FileAudio size={26} /> : <Upload size={26} />}
            </span>
            <span className="dropzone-title">
              {file ? "Cambiar archivo" : "Seleccionar archivo de audio"}
            </span>
          </label>
          <p className="dropzone-hint" id="audio-file-help">
            MP3, WAV, M4A, MP4 o WebM · Máximo {MAX_AUDIO_BYTES / 1_000_000} MB
          </p>
        </div>
      )}
      {error && (
        <div className="notice error" role="alert">
          {error}
        </div>
      )}
      {file && (
        <div className="file-summary">
          <h2>{file.name}</h2>
          <p>{(file.size / 1_000_000).toFixed(1)} MB</p>
          {url && (
            <div className="audio-review">
              <audio
                controls
                src={url}
                aria-label="Escuchar audio seleccionado"
              />
              <a href={url} download={file.name} className="text-button">
                <Download size={15} />
                Descargar audio
              </a>
            </div>
          )}
        </div>
      )}
      {onProcess && file && url && (
        <div className="sticky-actions">
          <button className="button primary wide" onClick={onProcess}>
            Procesar reunión
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
