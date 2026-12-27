import { cardLabel } from "../domain/catalog";
import type { ScreenProps } from "./shared";
import { SlotLabel } from "./SeasonPicker";
import { TeamBadge } from "./TeamBadge";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { displayPercent, groupByTeam, type Card } from "../domain/catalog";
import type { Entry } from "../domain/inventory";
import { packSummary } from "../domain/pack";

type Props = {
  sections: ScreenProps["sections"];
  team: string;
  chooseTeam: (team: string) => void;
  cards: Card[];
  entries: Entry[];
  before: number;
  after: number;
  busy: boolean;
  review: boolean;
  showReview: (open: boolean) => void;
  add: (card: Card) => void;
  remove: (index: number) => void;
  reset: () => void;
  confirm: () => void;
};

export function PackGrid({
  sections: { visible, picker },
  cards,
  team,
  chooseTeam,
  entries,
  before,
  after,
  busy,
  review,
  showReview,
  add,
  remove,
  reset,
  confirm,
}: Props) {
  const { groups, fresh, repeats, unresolved } = packSummary(entries);
  const last = entries.at(-1);
  const squads = groupByTeam(visible);
  return (
    <>
      {review && (
        <button
          className="link"
          disabled={busy}
          onClick={() => showReview(false)}
        >
          <ArrowLeft size={18} />
          Seguir añadiendo
        </button>
      )}
      <div className="pack-summary" aria-live="polite">
        <div className="row">
          <strong>{review ? "Resumen" : "Tus sobres"}</strong>
          <span>
            Álbum · {displayPercent(before)} → {displayPercent(after)}
          </span>
        </div>
        <div className="setup-totals">
          <span>
            <b>{entries.length}</b>Cromos
          </span>
          <span>
            <b>{fresh}</b>Nuevos
          </span>
          <span>
            <b>{repeats}</b>Repes
          </span>
        </div>
      </div>
      {unresolved > 0 && (
        <p className="pack-warning" role="alert">
          Hay números por revisar. Vuelve a «{cards.some(c => c.club) ? "Por equipo" : "Por número"}» antes de guardar.
        </p>
      )}
      {review ? (
        <div className="list">
          {!groups.size && (
            <p className="empty">Vuelve a la cuadrícula para añadir cromos.</p>
          )}
          {Array.from(groups.values()).map(({ card, count, isNew, last }) => {
            const extra = count - Number(isNew);
            return (
              <article className="card" key={card.id}>
                <div className="info min-w-0 flex-1">
                  <strong>
                    {card.code} · {cardLabel(card)}
                  </strong>
                  <span className={"status " + (isNew ? "owned" : "spare")}>
                    {isNew && "Nuevo"}
                    {isNew && extra > 0 && " + "}
                    {extra > 0 && extra + (extra === 1 ? " repe" : " repes")}
                  </span>
                </div>
                <div className="stepper">
                  <button
                    disabled={busy}
                    aria-label={"Restar del lote " + card.code}
                    onClick={() => remove(last)}
                  >
                    {count === 1 ? <Trash2 size={18} /> : <Minus size={18} />}
                  </button>
                  <b>{count}</b>
                  <button
                    disabled={busy}
                    aria-label={"Sumar al lote " + card.code}
                    onClick={() => add(card)}
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <>
          <div className="pack-teams">
            <p className="hint">
              Toca cada número tantas veces como te haya salido.
            </p>
            <div className="row gap pack-tools" onChange={event => {
              const section = event.currentTarget.closest(".pack-teams");
              if (section && section.getBoundingClientRect().top < 0)
                section.scrollIntoView();
            }}>
              {picker ?? (
                <select
                  aria-label="Equipo de los sobres"
                  value={team}
                  onChange={event => chooseTeam(event.target.value)}
                >
                  <option value="">{cards[0]?.section ? "Todos los grupos" : "Todos los equipos"}</option>
                  {squads.map(([name]) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              )}
              <button
                className="link"
                aria-label="Quitar último"
                disabled={busy || !last}
                onClick={() => remove(entries.length - 1)}
              >
                <Undo2 size={17} />
                {last
                  ? "Quitar " + (last.card?.code ?? last.code)
                  : "Quitar último"}
              </button>
            </div>
            {squads
              .filter(([name]) => picker || !team || name === team)
              .map(([name, squad]) => {
                const total = squad.reduce(
                  (count, card) => count + (groups.get(card.id)?.count ?? 0),
                  0,
                );
                return (
                  <section className="squad" key={name} aria-label={name}>
                    <div className="row gap">
                      <h2 className="team-name">
                        <TeamBadge team={name} />
                        {name}
                      </h2>
                      <span className="team-count">En el lote · {total}</span>
                    </div>
                    <div className="slot-grid pack-grid">
                      {squad.map((card) => {
                        const count = groups.get(card.id)?.count ?? 0;
                        return (
                          <button
                            key={card.id}
                            aria-label={"Añadir al lote " + card.code + (card.section ? " · " + card.section + " · " + card.name : "")}
                            aria-describedby={"batch-count-" + card.id}
                            disabled={busy}
                            className={count ? "picked" : ""}
                            onClick={() => add(card)}
                          >
                            <strong><SlotLabel card={card} /></strong>
                            <span aria-hidden>
                              {count ? "×" + count : <Plus size={16} />}
                            </span>
                            <small
                              className="sr-only"
                              id={"batch-count-" + card.id}
                            >
                              {count} en los sobres
                            </small>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
          </div>
        </>
      )}
      <div className="actions">
        <button disabled={busy} onClick={reset}>
          Cancelar
        </button>
        {review ? (
          <button
            className="primary"
            disabled={busy || !entries.length || !!unresolved}
            onClick={confirm}
          >
            <Check size={18} />
            Guardar sobres
          </button>
        ) : (
          <button
            className="primary"
            disabled={busy || !entries.length || !!unresolved}
            onClick={() => showReview(true)}
          >
            Revisar sobres{" "}
            {entries.length > 0 && <span aria-hidden>· {entries.length}</span>}
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </>
  );
}
