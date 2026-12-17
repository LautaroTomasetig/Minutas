"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ChevronDown,
  Plus,
  Trash2,
  Users,
  Mic,
  MonitorSpeaker,
  CalendarDays,
  Upload,
} from "lucide-react";
import { meetingSchema, newMeeting, type Meeting } from "@/lib/schemas/meeting";

export function MeetingForm({
  onSubmit,
  initialValue,
  submitLabel = "Iniciar reunión",
  editing = false,
  source = "microphone",
}: {
  onSubmit: (meeting: Meeting) => void;
  initialValue?: Meeting;
  submitLabel?: string;
  editing?: boolean;
  /** Where the audio will come from; it only changes the hint under the button. */
  source?: "microphone" | "system" | "file";
}) {
  const [value, setValue] = useState<Meeting>(initialValue ?? newMeeting);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Both sections start folded so the two things to configure are in view;
  // when editing an existing minute they start unfolded.
  const [open, setOpen] = useState({ details: editing, people: editing });
  const field = (
    name: "title" | "author" | "location" | "date" | "time",
    label: string,
    placeholder = "",
    type = "text",
  ) => (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {["title", "author"].includes(name) && (
          <span className="required"> *</span>
        )}
      </label>
      <input
        id={name}
        type={type}
        placeholder={placeholder}
        value={value[name]}
        maxLength={name === "title" ? 160 : 200}
        required={name !== "location"}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        onChange={(e) => setValue({ ...value, [name]: e.target.value })}
      />
      {errors[name] && (
        <span className="field-error" id={`${name}-error`}>
          {errors[name]}
        </span>
      )}
    </div>
  );
  const people = value.participants.filter((p) => p.name.trim()).length;
  const peopleInvalid = Object.keys(errors).some((k) =>
    k.startsWith("participants"),
  );
  const detailsInvalid = Object.keys(errors).some(
    (k) => !k.startsWith("participants"),
  );
  // After the unfold transition, scroll just enough to show the whole section
  // above the sticky action bar. Folding it back shrinks the page, so the
  // browser returns to the full-screen view by itself.
  const reveal = (section: HTMLElement) =>
    setTimeout(() => {
      const bar = section
        .closest("form")
        ?.querySelector<HTMLElement>(".sticky-actions");
      const rect = section.getBoundingClientRect();
      const hidden =
        rect.bottom - (window.innerHeight - (bar?.offsetHeight ?? 0) + 8);
      if (hidden > 0)
        window.scrollBy({
          top: Math.min(hidden, rect.top - 12),
          behavior: "smooth",
        });
    }, 320);
  const section = (
    key: keyof typeof open,
    icon: ReactNode,
    title: string,
    summary: string,
    chip: { tone: string; label: string },
    children: ReactNode,
  ) => (
    <details
      className="form-section"
      open={open[key]}
      onToggle={(e) => {
        const isOpen = e.currentTarget.open;
        setOpen((current) =>
          current[key] === isOpen ? current : { ...current, [key]: isOpen },
        );
        if (isOpen && !editing) reveal(e.currentTarget);
      }}
    >
      <summary>
        <span className="section-icon">{icon}</span>
        <span className="form-section-text">
          <strong>{title}</strong>
          <span>{summary}</span>
        </span>
        <span className={`section-chip ${chip.tone}`}>{chip.label}</span>
        <ChevronDown className="section-chevron" size={20} aria-hidden />
      </summary>
      <div className="form-section-body">{children}</div>
    </details>
  );
  return (
    <form
      className="meeting-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const result = meetingSchema.safeParse(value);
        if (!result.success) {
          const found = Object.fromEntries(
            result.error.issues.map((issue) => [
              issue.path.join("."),
              issue.message,
            ]),
          );
          setErrors(found);
          // Unfold whichever section holds an error so the focus lands on it.
          const keys = Object.keys(found);
          setOpen((current) => ({
            details:
              current.details ||
              keys.some((k) => !k.startsWith("participants")),
            people:
              current.people || keys.some((k) => k.startsWith("participants")),
          }));
          requestAnimationFrame(() =>
            document
              .querySelector<HTMLElement>('[aria-invalid="true"]')
              ?.focus(),
          );
          return;
        }
        setErrors({});
        onSubmit(result.data);
      }}
    >
      <div className={editing ? "card form-card" : "form-fields"}>
        {section(
          "details",
          <CalendarDays size={19} />,
          "Los detalles de la reunión",
          value.title.trim()
            ? [value.title.trim(), value.author.trim()]
                .filter(Boolean)
                .join(" · ")
            : "Título, autor, lugar, fecha y hora.",
          detailsInvalid
            ? { tone: "error", label: "Revisar" }
            : value.title.trim() && value.author.trim()
              ? { tone: "done", label: "Completo" }
              : { tone: "required", label: "Obligatorio" },
          <>
            {field(
              "title",
              "Título de la reunión",
              "Ej. Seguimiento del proyecto",
            )}
            <div className="form-grid">
              {field("author", "Autor de la minuta", "Tu nombre")}
              {field(
                "location",
                "Lugar o modalidad",
                "Ej. Sala de reuniones · Online",
              )}
            </div>
            <div className="form-grid">
              {field("date", "Fecha", "", "date")}
              {field("time", "Hora", "", "time")}
            </div>
          </>,
        )}
        {section(
          "people",
          <Users size={19} />,
          "¿Quiénes participan?",
          people
            ? `${people} participante${people > 1 ? "s" : ""}`
            : "Agregá sus nombres y, si corresponde, su área.",
          peopleInvalid
            ? { tone: "error", label: "Revisar" }
            : { tone: "optional", label: "Opcional" },
          <>
            {value.participants.length === 0 && (
              <p className="empty-inline">
                Todavía no agregaste participantes. Podés comenzar sin ellos.
              </p>
            )}
            {value.participants.map((person, index) => (
              <div className="participant-row" key={index}>
                <div className="field">
                  <label htmlFor={`person-${index}`}>
                    Participante {index + 1}
                  </label>
                  <input
                    id={`person-${index}`}
                    value={person.name}
                    placeholder="Nombre y apellido"
                    maxLength={120}
                    aria-invalid={!!errors[`participants.${index}.name`]}
                    aria-describedby={
                      errors[`participants.${index}.name`]
                        ? `person-error-${index}`
                        : undefined
                    }
                    onChange={(e) =>
                      setValue({
                        ...value,
                        participants: value.participants.map((p, i) =>
                          i === index ? { ...p, name: e.target.value } : p,
                        ),
                      })
                    }
                  />
                  {errors[`participants.${index}.name`] && (
                    <span className="field-error" id={`person-error-${index}`}>
                      {errors[`participants.${index}.name`]}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label htmlFor={`area-${index}`}>
                    Área <span className="muted">(opcional)</span>
                  </label>
                  <input
                    id={`area-${index}`}
                    value={person.area}
                    placeholder="Ej. Operaciones"
                    maxLength={120}
                    onChange={(e) =>
                      setValue({
                        ...value,
                        participants: value.participants.map((p, i) =>
                          i === index ? { ...p, area: e.target.value } : p,
                        ),
                      })
                    }
                  />
                </div>
                <button
                  type="button"
                  className="icon-button remove-person"
                  aria-label={`Eliminar participante ${index + 1}`}
                  onClick={() =>
                    setValue({
                      ...value,
                      participants: value.participants.filter(
                        (_, i) => i !== index,
                      ),
                    })
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="button secondary small"
              disabled={value.participants.length >= 100}
              onClick={() =>
                setValue({
                  ...value,
                  participants: [...value.participants, { name: "", area: "" }],
                })
              }
            >
              <Plus size={16} />
              Agregar participante
            </button>
          </>,
        )}
      </div>
      <div className={editing ? "form-bottom" : "sticky-actions"}>
        <button
          className={editing ? "button primary" : "button primary wide"}
          type="submit"
        >
          {submitLabel}
          <ArrowRight size={18} />
        </button>
        <p className="action-note">
          {editing ? (
            "Los cambios se aplican a la minuta de esta sesión."
          ) : source === "file" ? (
            <>
              <Upload size={14} />
              En el siguiente paso elegís el archivo de audio.
            </>
          ) : source === "system" ? (
            <>
              <MonitorSpeaker size={14} />
              Vas a elegir la pestaña de la llamada: activá «Compartir audio».
            </>
          ) : (
            <>
              <Mic size={14} />
              Te pediremos acceso al micrófono al comenzar.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
