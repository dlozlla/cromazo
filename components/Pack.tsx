import { cardLabel } from "../domain/catalog";
import { useState, type Dispatch, type SetStateAction } from "react";
import { PackageOpen, Check, Plus, Trash2, Grid2X2, Hash } from "lucide-react";
import { stats, displayPercent } from "../domain/catalog";
import { preview } from "../domain/inventory";
import { Undo, type ScreenProps } from "./shared";

import {
  addToPack,
  editPackText,
  emptyPack,
  packCodes,
  removeFromPack,
  type PackDraft,
} from "../domain/pack";
import { PackGrid } from "./PackGrid";

export function Pack(
  props: ScreenProps & {
    pack: PackDraft;
    setPack: Dispatch<SetStateAction<PackDraft>>;
  },
) {
  const {
    album,
    scope: { catalog },
    save,
    busy,
  } = props;
  const { pack, setPack } = props;
  const { raw, number, choices, grid } = pack;
  const [review, setReview] = useState(false);
  const codes = packCodes(pack);
  function showReview(open: boolean) {
    setReview(open);
    window.scrollTo(0, 0);
  }
  function setNumber(value: string) {
    const choices = { ...pack.choices };
    if (number.trim()) delete choices[codes.length - 1];
    setPack({ ...pack, number: value, choices });
  }
  function remove(index: number) {
    setPack((draft) => removeFromPack(draft, index));
  }
  const { entries, next } = preview(
    catalog.cards,
    album.quantities,
    codes,
    choices,
  );
  const valid = entries.length > 0 && entries.every((e) => e.card);
  const before = stats(album.goal, album.quantities),
    after = stats(album.goal, next);
  function reset() {
    setPack({ ...emptyPack, grid });
    showReview(false);
  }
  function append() {
    if (number.trim()) setPack(addToPack(pack));
  }
  async function confirm() {
    const ids = entries.flatMap((e) => (e.card ? [e.card.id] : []));
    const newCards = entries.filter((entry) => entry.status === "Nuevo").length;
    if (
      valid &&
      (await save(
        { kind: "pack", ids },
        (grid ? "Sobres guardados · " : "Sobre guardado · ") +
          newCards +
          (newCards === 1 ? " nuevo · " : " nuevos · ") +
          displayPercent(after.percent),
      ))
    )
      reset();
  }
  return (
    <section className="panel workflow">
      <div className="row">
        <h1>Abrir sobre</h1>
        <PackageOpen size={31} />
      </div>
      {!review && (
        <>
          <div className="tabs pack-modes">
            <button
              aria-pressed={!grid}
              disabled={busy}
              onClick={() => setPack({ ...pack, grid: false })}
            >
              <Hash size={17} />
              Por número
            </button>
            <button
              aria-pressed={grid}
              disabled={busy}
              onClick={() => setPack({ ...pack, grid: true })}
            >
              <Grid2X2 size={17} />
              Cuadrícula
            </button>
          </div>
          <Undo {...props} kind="pack" />
        </>
      )}
      {grid ? (
        <PackGrid
          team={pack.team}
          chooseTeam={(team) => setPack({ ...pack, team })}
          cards={catalog.cards}
          entries={entries}
          before={before.percent}
          after={after.percent}
          busy={busy}
          review={review}
          showReview={showReview}
          add={(card) => setPack((draft) => addToPack(draft, card))}
          remove={remove}
          reset={reset}
          confirm={confirm}
        />
      ) : (
        <>
          <form
            className="row gap"
            onSubmit={(e) => {
              e.preventDefault();
              append();
            }}
          >
            <div className="search flex items-center">
              <input
                aria-label="Número del sobre"
                inputMode="numeric"
                placeholder="Número"
                autoComplete="off"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
              <button
                type="button"
                className="bis"
                disabled={!/^\d+$/.test(number)}
                onClick={() => setNumber(number + " BIS")}
              >
                BIS
              </button>
            </div>
            <button
              className="primary"
              disabled={!number.trim()}
              aria-label="Añadir al sobre"
            >
              <Plus size={21} />
            </button>
          </form>
          <label className="block">
            O pega una lista
            <textarea
              rows={2}
              placeholder="474 473 7 BIS 474"
              value={raw}
              onChange={(e) => setPack(editPackText(pack, e.target.value))}
            />
          </label>
          <p className="hint">
            Separa los números con espacios, comas o saltos de línea. Puedes
            repetir cromos.
          </p>
          <div className="row">
            <h2>Tu sobre ({codes.length})</h2>
            <b>
              {displayPercent(before.percent)} → {displayPercent(after.percent)}
            </b>
          </div>
          {entries.map(({ code, options, card, status }, i) => (
            <div className="pack-entry" key={i}>
              <div className="flex-1 min-w-0">
                {options.length > 1 ? (
                  <label>
                    Elige la variante de {code}
                    <select
                      aria-label={"Variante " + (i + 1)}
                      value={card?.id ?? ""}
                      onChange={(e) =>
                        setPack({
                          ...pack,
                          choices: { ...choices, [i]: e.target.value },
                        })
                      }
                    >
                      <option value="">Elige una…</option>
                      {options.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} · {cardLabel(c)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <strong>
                    {code} ·{" "}
                    {card ? cardLabel(card) :
                      "No está en esta colección. Corrígelo arriba."}
                  </strong>
                )}
              </div>
              {status && (
                <span className={status === "Nuevo" ? "owned" : "spare"}>
                  {status}
                </span>
              )}
              <button
                className="square"
                aria-label={"Quitar posición " + (i + 1)}
                onClick={() => remove(i)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          <div className="actions">
            <button onClick={reset} disabled={busy}>
              Cancelar
            </button>
            <button
              className="primary"
              disabled={!valid || busy}
              onClick={confirm}
            >
              <Check size={19} />
              Guardar sobre
            </button>
          </div>
        </>
      )}
    </section>
  );
}
