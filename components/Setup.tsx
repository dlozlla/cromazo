import { cardLabel } from "../domain/catalog";
import { SlotLabel, useSections } from "./SeasonPicker";
import { TeamBadge } from "./TeamBadge";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ListChecks,
  LockKeyhole,
  Minus,
  Plus,
} from "lucide-react";
import { extras, groupByTeam } from "../domain/catalog";
import { setupPreview, type SetupDraft } from "../domain/setup";
import type { ScreenProps } from "./shared";

const stages = ["Mi álbum", "Mis repes", "Resumen"] as const;
type Step = (typeof stages)[number];

export function Setup({
  scope,
  album,
  busy,
  save,
  close,
}: ScreenProps & { close: () => void }) {
  const [step, setStep] = useState<Step>("Mi álbum");
  const [draft, setDraft] = useState<SetupDraft>({});
  const [reviewRevision, setReviewRevision] = useState(album.revision);
  const { cards } = scope.catalog;
  const { visible, picker } = useSections(cards, "Colección principal");
  const current = album.quantities;
  const { selected, quantities, updates, invalid, valid, total, spare } =
    setupPreview(cards, current, draft);
  const changed = selected.filter((c) => updates[c.id] !== undefined);
  const stale = reviewRevision !== album.revision;
  const index = stages.indexOf(step);
  const Icon = [BookOpen, Copy, ListChecks][index];
  function go(next: Step) {
    setStep(next);
    if (next === "Resumen") setReviewRevision(album.revision);
    window.scrollTo(0, 0);
  }
  function toggle(id: string) {
    const next = { ...draft };
    if (Object.hasOwn(next, id)) delete next[id];
    else next[id] = "0";
    setDraft(next);
  }
  async function confirm() {
    if (stale || !valid || !changed.length) return;
    if (
      await save({ kind: "setup", quantities: updates }, "¡Colección guardada!")
    )
      close();
  }
  return (
    <section className="workflow setup">
      <div className="row">
        <button
          className="link"
          disabled={busy}
          onClick={() => (index ? go(stages[index - 1]) : close())}
        >
          <ArrowLeft size={18} />
          {index ? stages[index - 1] : "Cancelar"}
        </button>
        <span className="setup-stage">
          {index < 2 ? "Paso " + (index + 1) + " de 2" : "Antes de guardar"}
        </span>
      </div>
      <div className="setup-summary">
        <div className="row">
          <h1>{step}</h1>
          <Icon size={28} />
        </div>
        <div className="setup-totals" aria-live="polite">
          <span>
            <b>{selected.length}</b>En el álbum
          </span>
          <span>
            <b>{valid ? spare : "–"}</b>Repes
          </span>
          <span>
            <b>{valid ? total : "–"}</b>Total
          </span>
        </div>
      </div>
      {step === "Mi álbum" && (
        <>
          <p className="hint">
            Toca los números que tienes en el álbum.{" "}
            {selected.some((c) => current[c.id] > 0) &&
              "Los del candado ya estaban guardados."}
          </p>
          {picker}
          {groupByTeam(visible).map(([team, squad]) => (
            <section className="squad" key={team}>
              <div className="row">
                <h2 className="team-name">
                  <TeamBadge team={team} />
                  {team}
                </h2>
                <strong>
                  {
                    squad.filter(
                      (c) => current[c.id] > 0 || Object.hasOwn(draft, c.id),
                    ).length
                  }{" "}
                  de {squad.length}
                </strong>
              </div>
              <div className="slot-grid">
                {squad.map((card) => {
                  const { id, code } = card;
                  const name = cardLabel(card);
                  const saved = current[id] > 0;
                  const marked = saved || Object.hasOwn(draft, id);
                  return (
                    <button
                      key={id}
                      disabled={saved}
                      aria-label={code + " · " + name}
                      aria-pressed={marked}
                      onClick={() => toggle(id)}
                    >
                      <span><SlotLabel card={card} /></span>
                      {saved ? (
                        <LockKeyhole size={13} />
                      ) : (
                        marked && <Check size={15} />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </>
      )}
      {step === "Mis repes" && (
        <>
          <p className="hint">
            Toca el número y escribe cuántas repes tienes en el taco. No cuentes
            la del álbum. Si no tienes repes, deja el 0.
          </p>
          <div className="list">
            {selected.map((card, i) => {
              const { id, code } = card;
              const name = cardLabel(card);
              const raw = draft[id] ?? String(extras(current[id] ?? 0));
              const bad = invalid.has(id);
              const set = (value: string) =>
                setDraft((prev) => ({ ...prev, [id]: value }));
              const field = "extras-" + id;
              return (
                <div key={id} className="card extra-row">
                  <label htmlFor={field} className="extra-label">
                    <strong>{code}</strong>
                    <span>{name}</span>
                    {!bad && <small>Total · {quantities[id]}</small>}
                  </label>
                  <div className="stepper">
                    <button
                      aria-label={"Restar repe " + code}
                      disabled={bad || Number(raw) === 0}
                      onClick={() => set(String(Number(raw) - 1))}
                    >
                      <Minus size={18} />
                    </button>
                    <input
                      id={field}
                      aria-label={"Repes del " + code}
                      inputMode="numeric"
                      autoComplete="off"
                      aria-invalid={bad}
                      value={raw}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => set(e.target.value)}
                      enterKeyHint={i + 1 < selected.length ? "next" : "done"}
                      onKeyDown={(e) => {
                        if (e.key !== "Enter" || bad) return;
                        const next = selected[i + 1];
                        if (next)
                          document.getElementById("extras-" + next.id)?.focus();
                        else e.currentTarget.blur();
                      }}
                    />
                    <button
                      aria-label={"Sumar repe " + code}
                      disabled={bad || !Number.isSafeInteger(Number(raw) + 2)}
                      onClick={() => set(String(Number(raw) + 1))}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                  {bad && (
                    <span role="alert">
                      Escribe 0 o un número entero válido de repes.
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {!invalid.size && !valid && (
            <p role="alert">El total es demasiado grande. Revisa las repes.</p>
          )}
        </>
      )}
      {step === "Resumen" && (
        <>
          <p className="hint">
            Comprueba las copias de cada cromo. El total incluye la del álbum y
            las repes.
          </p>
          {stale && (
            <p role="alert">
              Tu colección ha cambiado. Vuelve a Mis repes para revisar las
              cantidades.
            </p>
          )}
          <div className="list">
            {changed.map((card) => (
              <div key={card.id} className="card setup-review">
                <div className="info min-w-0 flex-1">
                  <strong>
                    {card.code} · {cardLabel(card)}
                  </strong>
                  <span className="status owned">
                    1 en el álbum · {extras(quantities[card.id])}{" "}
                    {quantities[card.id] === 2 ? "repe" : "repes"}
                  </span>
                </div>
                <b>
                  {current[card.id] ?? 0} → {quantities[card.id]}
                </b>
              </div>
            ))}
          </div>
          <p className="hint">
            {changed.length
              ? "Solo se actualizarán estos cromos."
              : "Todo está igual. No hay cambios que guardar."}
          </p>
        </>
      )}
      <div className="actions">
        {index > 0 && (
          <button disabled={busy} onClick={close}>
            Cancelar
          </button>
        )}
        {step === "Mi álbum" ? (
          <button
            className="primary"
            disabled={!selected.length}
            onClick={() => go("Mis repes")}
          >
            Mis repes <ArrowRight size={18} />
          </button>
        ) : step === "Mis repes" ? (
          <button
            className="primary"
            disabled={!valid || !selected.length}
            onClick={() => go("Resumen")}
          >
            Revisar colección <ArrowRight size={18} />
          </button>
        ) : (
          <button
            className="primary"
            disabled={busy || !valid || !changed.length || stale}
            onClick={confirm}
          >
            <Check size={18} />
            Guardar colección
          </button>
        )}
      </div>
    </section>
  );
}
