import {
  Check,
  FileText,
  Languages,
  LoaderCircle,
  Sparkles,
  Upload,
} from "lucide-react";
export type ProcessingStage =
  "uploading" | "transcribing" | "translating" | "generating";

export const processingTitles: Record<ProcessingStage, string> = {
  uploading: "Estamos subiendo el audio de tu reunión.",
  transcribing: "Tu conversación está tomando forma.",
  translating: "La misma conversación, en español.",
  generating: "Ordenando las ideas de tu equipo.",
};

const flows = {
  audio: [
    {
      stage: "uploading",
      icon: Upload,
      title: "Subir el audio",
      text: "Lo enviamos de forma segura para procesarlo.",
    },
    {
      stage: "transcribing",
      icon: FileText,
      title: "Transcribir la conversación",
      text: "Conservamos el idioma original.",
    },
    {
      stage: "generating",
      icon: Sparkles,
      title: "Crear la minuta",
      text: "Temas, decisiones y próximos pasos.",
    },
  ],
  translation: [
    {
      stage: "translating",
      icon: Languages,
      title: "Traducir al español",
      text: "El texto original se mantiene disponible.",
    },
  ],
} as const;

export function ProcessingStatus({
  stage,
  onCancel,
}: {
  stage: ProcessingStage;
  onCancel: () => void;
}) {
  const flow = stage === "translating" ? flows.translation : flows.audio;
  const current = flow.findIndex((item) => item.stage === stage);
  return (
    <div className="processing">
      <ol className="processing-steps" role="status" aria-live="polite">
        {flow.map(({ stage: key, icon: Icon, title, text }, index) => {
          const state =
            index < current ? "done" : index === current ? "active" : "pending";
          return (
            <li key={key} className={state}>
              <span className="processing-icon">
                {state === "done" ? (
                  <Check size={19} />
                ) : state === "active" ? (
                  <LoaderCircle size={19} className="spin" />
                ) : (
                  <Icon size={19} />
                )}
              </span>
              <div>
                <strong>
                  {title}
                  {state === "active" && "…"}
                </strong>
                <p>{text}</p>
              </div>
              {state === "active" && (
                <span className="processing-bar" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
      <div className="sticky-actions">
        <button className="button dark wide" onClick={onCancel}>
          Cancelar procesamiento
        </button>
        <p className="action-note">
          Tus datos se conservan en esta sesión si cancelás.
        </p>
      </div>
    </div>
  );
}
