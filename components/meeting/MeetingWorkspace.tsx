"use client";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Mic,
  MonitorSpeaker,
  Upload,
} from "lucide-react";
import { MeetingForm } from "./MeetingForm";
import type { Meeting } from "@/lib/schemas/meeting";
import type { Transcription } from "@/lib/schemas/api";
import {
  canCaptureSystemAudio,
  useAudioRecorder,
  type CaptureMode,
} from "@/hooks/useAudioRecorder";
import { AudioRecorder } from "./AudioRecorder";
import {
  RecordingWave,
  recordingHints,
  systemRecordingHints,
} from "./RecordingWave";
import { AudioFileInput } from "./AudioFileInput";
import {
  ProcessingStatus,
  processingTitles,
  type ProcessingStage,
} from "./ProcessingStatus";
import { TranscriptPanel } from "./TranscriptPanel";
import {
  generateMinute,
  transcribeAudio,
  translateTranscript,
} from "@/lib/api/meetings";
import type { Minute } from "@/lib/schemas/minute";
import { MinuteResult } from "./MinuteResult";
import { Screen } from "@/components/ui/Screen";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  DoneArt,
  FormArt,
  MinuteArt,
  ProcessingArt,
  UploadArt,
} from "@/components/ui/Illustrations";

export function MeetingWorkspace({
  aiConfigured = false,
}: {
  aiConfigured?: boolean;
}) {
  const [audioSource, setAudioSource] = useState<CaptureMode | "file">(
    "microphone",
  );
  // Known only in the browser, so it is read after mounting (no SSR mismatch).
  const [systemAudio, setSystemAudio] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSystemAudio(canCaptureSystemAudio());
  }, []);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  // Meeting data kept while the user steps back to edit it.
  const [draft, setDraft] = useState<Meeting | null>(null);
  const [confirmBack, setConfirmBack] = useState(false);
  const [transcription, setTranscription] = useState<Transcription | null>(
    null,
  );
  const [translation, setTranslation] = useState<string | null>(null);
  const [minute, setMinute] = useState<Minute | null>(null);
  const [processing, setProcessing] = useState<ProcessingStage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const recorder = useAudioRecorder();
  const recordingBusy = [
    "requesting",
    "recording",
    "paused",
    "stopping",
  ].includes(recorder.status);
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!meeting && !draft) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const navigate = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("a[href]") &&
        !target.closest("a[download]") &&
        !window.confirm(
          "Al salir se perderán los datos de esta sesión. ¿Querés salir?",
        )
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", navigate, true);
    };
  }, [meeting, draft]);
  // Step 2 → step 1: keep the details (and any audio) so they can be edited.
  function backToDetails() {
    if (recorder.status === "recording") recorder.pause();
    setDraft(meeting);
    setMeeting(null);
    setError(null);
  }
  // Step 4 → step 2: the audio stays; the text generated from it is dropped.
  function backToAudio() {
    setConfirmBack(false);
    setTranscription(null);
    setTranslation(null);
    setMinute(null);
    setError(null);
  }
  async function processAudio() {
    const audio = audioSource === "file" ? audioFile : recorder.blob;
    if (!audio || controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setError(null);
    setProcessing("uploading");
    try {
      const transcript = await transcribeAudio(
        audio,
        current.signal,
        setProcessing,
      );
      setTranscription(transcript);
      if (meeting) {
        setProcessing("generating");
        setMinute(
          (await generateMinute(transcript.transcript, meeting, current.signal))
            .minutes,
        );
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos procesar el audio.",
      );
    } finally {
      controller.current = null;
      setProcessing(null);
    }
  }
  async function generate() {
    if (!transcription || !meeting || controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setError(null);
    setProcessing("generating");
    try {
      setMinute(
        (
          await generateMinute(
            transcription.transcript,
            meeting,
            current.signal,
          )
        ).minutes,
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos generar la minuta.",
      );
    } finally {
      controller.current = null;
      setProcessing(null);
    }
  }
  async function translate() {
    if (!transcription || controller.current) return;
    const current = new AbortController();
    controller.current = current;
    setError(null);
    setProcessing("translating");
    try {
      setTranslation(
        (await translateTranscript(transcription.transcript, current.signal))
          .translatedTranscript,
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos traducir el texto.",
      );
    } finally {
      controller.current = null;
      setProcessing(null);
    }
  }
  const notices = error && (
    <div className="notice error" role="alert">
      <AlertCircle size={17} />
      {error}
    </div>
  );
  const sessionNote = (
    <p className="session-note">
      El audio y los datos permanecen en esta pestaña. Se perderán al salir o
      recargar.
    </p>
  );
  const sourceSwitch = (source: "microphone" | "file") => (
    <button
      type="button"
      className="text-button"
      onClick={() => {
        setAudioSource(source);
        setError(null);
      }}
    >
      {source === "file" ? <Upload size={15} /> : <Mic size={15} />}
      {source === "file" ? "Subir audio" : "Grabar con micrófono"}
    </button>
  );

  // Step 3: processing, whatever produced the audio or text.
  if (processing)
    return (
      <Screen
        step={3}
        title="Procesando"
        hint={<p>{processingTitles[processing]}</p>}
        art={<ProcessingArt />}
        fit
      >
        <ProcessingStatus
          stage={processing}
          onCancel={() => controller.current?.abort()}
        />
      </Screen>
    );

  // Step 1: meeting details and audio source.
  if (!meeting)
    return (
      <Screen
        step={1}
        title="Nueva reunión"
        hint={
          <p>
            Contanos de qué se trata. Solo el título y tu nombre son
            obligatorios.
          </p>
        }
        art={<FormArt />}
        back="/"
      >
        {!aiConfigured && (
          <div className="notice">
            <AlertCircle size={17} />
            <p>
              La generación con IA todavía no está disponible. Podés grabar la
              reunión y descargar el audio.
            </p>
          </div>
        )}
        {notices}
        <p className="body-label">¿Cómo querés sumar el audio?</p>
        <div
          className="source-options"
          role="group"
          aria-label="Origen del audio"
        >
          {(
            [
              [
                "microphone",
                Mic,
                "Grabar con micrófono",
                "Grabá ahora, desde el navegador.",
              ],
              ...(systemAudio
                ? ([
                    [
                      "system",
                      MonitorSpeaker,
                      "Reunión online",
                      "Grabá la videollamada que tenés en otra pestaña.",
                    ],
                  ] as const)
                : []),
              [
                "file",
                Upload,
                "Subir audio",
                "Usá una grabación que ya tengas.",
              ],
            ] as const
          ).map(([source, Icon, label, text]) => (
            <button
              key={source}
              type="button"
              className="source-option"
              aria-label={label}
              aria-describedby={`source-${source}`}
              aria-pressed={audioSource === source}
              // A recorded take belongs to its source; "Grabar de nuevo" frees it.
              disabled={recordingBusy || recorder.status === "finished"}
              onClick={() => {
                setAudioSource(source);
                setError(null);
              }}
            >
              <span className="source-icon">
                <Icon size={22} />
              </span>
              <strong>{label}</strong>
              <span id={`source-${source}`}>{text}</span>
              <span className="source-check" aria-hidden="true">
                <Check size={13} strokeWidth={3} />
              </span>
            </button>
          ))}
        </div>
        <MeetingForm
          initialValue={draft ?? undefined}
          source={audioSource}
          submitLabel={
            audioSource === "file"
              ? "Continuar con audio"
              : recordingBusy || recorder.status === "finished"
                ? "Volver a la reunión"
                : undefined
          }
          onSubmit={(value) => {
            setMeeting(value);
            setDraft(null);
            // A take that is paused or finished is kept; only start fresh.
            if (
              audioSource !== "file" &&
              (recorder.status === "idle" || recorder.status === "error")
            )
              void recorder.start(audioSource);
          }}
        />
      </Screen>
    );

  // Step 2: record or pick the audio.
  const detailsBack = {
    label: "Volver a los datos de la reunión",
    onClick: backToDetails,
  };
  if (!transcription)
    return audioSource !== "file" ? (
      <Screen
        step={2}
        title={
          recorder.status === "finished" ? "Reunión finalizada" : "En reunión"
        }
        hint={
          <p>
            <strong>{meeting.title}</strong>
            {
              (audioSource === "system"
                ? systemRecordingHints
                : recordingHints)[recorder.status]
            }
          </p>
        }
        art={
          recorder.status === "finished" ? (
            <DoneArt />
          ) : (
            <RecordingWave status={recorder.status} />
          )
        }
        back={detailsBack}
        fit
      >
        {notices}
        <AudioRecorder recorder={recorder} onProcess={processAudio} />
        {!recordingBusy && sourceSwitch("file")}
        {sessionNote}
      </Screen>
    ) : (
      <Screen
        step={2}
        title="Subí tu audio"
        hint={
          <p>
            <strong>{meeting.title}</strong>
            Elegí la grabación de la reunión y la convertimos en una minuta.
          </p>
        }
        art={<UploadArt />}
        back={detailsBack}
      >
        {notices}
        <AudioFileInput
          file={audioFile}
          onSelect={(file) => {
            setAudioFile(file);
            setError(null);
          }}
          onProcess={processAudio}
        />
        {sourceSwitch("microphone")}
        {sessionNote}
      </Screen>
    );

  // Step 4: the conversation in text and, once generated, the minute.
  const audioDetails = (
    <details className="audio-details">
      <summary>Escuchar o descargar el audio</summary>
      {audioSource === "file" ? (
        <AudioFileInput file={audioFile} />
      ) : (
        <AudioRecorder recorder={recorder} />
      )}
    </details>
  );
  const transcript = (
    <TranscriptPanel
      transcription={transcription}
      translation={translation}
      onTranslate={translate}
    />
  );
  return (
    <Screen
      step={4}
      title={minute ? "Tu minuta" : "Tu conversación"}
      hint={
        <p>
          {minute
            ? "Lo que se conversó, listo para convertirse en próximos pasos. Revisalo y exportalo."
            : "Revisá la transcripción y generá la minuta cuando quieras."}
        </p>
      }
      art={<MinuteArt />}
      back={{ label: "Volver al audio", onClick: () => setConfirmBack(true) }}
    >
      {confirmBack && (
        <ConfirmDialog
          title="¿Volver al audio?"
          description="El audio se conserva, pero se descartarán la transcripción y la minuta generadas, junto con los cambios que les hiciste."
          confirmLabel="Sí, volver"
          onCancel={() => setConfirmBack(false)}
          onConfirm={backToAudio}
        />
      )}
      {notices}
      {minute ? (
        <MinuteResult minute={minute} onChange={setMinute}>
          <details className="result-support">
            <summary>Consultar la transcripción</summary>
            {transcript}
          </details>
          {audioDetails}
        </MinuteResult>
      ) : (
        <>
          {transcript}
          {audioDetails}
          <div className="sticky-actions">
            <button className="button primary wide" onClick={generate}>
              Generar minuta en español
              <ArrowRight size={18} />
            </button>
          </div>
        </>
      )}
    </Screen>
  );
}
