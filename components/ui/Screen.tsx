import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const steps = ["Datos", "Audio", "Procesamiento", "Minuta"] as const;
export type Step = 1 | 2 | 3 | 4;

// Every screen of the flow shares this shell: an orange hero (back arrow,
// step dots, title, illustration) and a body whose main action stays in view.
export function Screen({
  step,
  title,
  hint,
  art,
  back,
  fit = false,
  children,
}: {
  step: Step;
  title: string;
  hint?: ReactNode;
  art?: ReactNode;
  /** A URL, or an in-flow step back that keeps the session data. */
  back?: string | { label: string; onClick: () => void };
  /** Lay the screen out to fit the viewport exactly (no page scroll). */
  fit?: boolean;
  children: ReactNode;
}) {
  const screen = `${step}-${title}`;
  return (
    <main className={`screen${fit ? " fit" : ""}`} data-step={step}>
      <section className="screen-hero">
        <div className="hero-top">
          {typeof back === "string" ? (
            <Link
              href={back}
              className="hero-back"
              aria-label="Volver al inicio"
            >
              <ArrowLeft size={27} strokeWidth={2.2} />
            </Link>
          ) : (
            back && (
              <button
                type="button"
                className="hero-back"
                aria-label={back.label}
                onClick={back.onClick}
              >
                <ArrowLeft size={27} strokeWidth={2.2} />
              </button>
            )
          )}
          <ol className="step-dots" aria-label="Progreso">
            {steps.map((label, index) => (
              <li
                key={label}
                className={
                  index + 1 === step ? "active" : index + 1 < step ? "done" : ""
                }
                aria-current={index + 1 === step ? "step" : undefined}
              >
                <span className="visually-hidden">
                  {label}
                  {index + 1 < step ? " (completado)" : ""}
                </span>
              </li>
            ))}
          </ol>
        </div>
        {/* Keys change with the screen so its entrance animation replays. */}
        <p className="hero-step" key={`step-${screen}`}>
          Paso {step} de 4 · {steps[step - 1]}
        </p>
        <h1 key={`title-${screen}`}>{title}</h1>
        {hint && (
          <div className="hero-hint" key={`hint-${screen}`}>
            {hint}
          </div>
        )}
        {art && <div className="hero-art">{art}</div>}
      </section>
      <div className="screen-body" key={`body-${screen}`}>
        {children}
      </div>
    </main>
  );
}
