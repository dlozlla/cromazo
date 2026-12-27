import { ClubPicker, useSections } from "./SeasonPicker";
import { cardLabel } from "../domain/catalog";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, Megaphone, X } from "lucide-react";
import { extras, lookup, type Card } from "../domain/catalog";
import { adjust, type Basket } from "../domain/trade";
import { emptyPatio, hear, hearCard, type Patio } from "../domain/patio";
import type { ScreenProps } from "./shared";

export function PatioMode({
  scope: { catalog },
  album,
  patio,
  setPatio,
  basket,
  setBasket,
  nextStep,
}: ScreenProps & {
  patio: Patio;
  setPatio: Dispatch<SetStateAction<Patio>>;
  basket: Basket;
  setBasket: Dispatch<SetStateAction<Basket>>;
  nextStep: { label: string; run: () => void };
}) {
  const [number, setNumber] = useState("");
  const [club, setClub] = useState<string>();
  const { visible, picker } = useSections(catalog.cards, "", () => {
    setPatio({ ...patio, heard: undefined, code: "" });
  });
  const pool = club ? visible.filter(c => c.club === club) : visible;
  const input = useRef<HTMLInputElement>(null);
  const counts = album.quantities;
  const goal = new Set(album.goal);
  const { heard, wanted, code } = patio;
  const options = code && !heard ? lookup(pool, code) : [];
  const card = heard && catalog.cards.find((c) => c.id === heard.id);

  function answer(next: Patio, focus = true) {
    // iPhone browsers have no vibration support, so the screen carries the news.
    if (next.heard?.verdict === "missing") navigator.vibrate?.(200);
    setPatio(next);
    setNumber("");
    if (focus) input.current?.focus();
  }
  function choose(option: Card) {
    answer(hearCard(patio, option, counts, basket.take));
  }
  function finish() {
    setBasket((previous) =>
      wanted.reduce(
        (next, id) => adjust(next, "take", id, 1, counts[id] ?? 0),
        previous,
      ),
    );
    setPatio(emptyPatio);
    nextStep.run();
  }
  const verdict = (
      <div className="verdict" role="status">
        {card && heard ? (
          <div key={heard.turn} className="verdict-card">
            <b>{card.code}</b>
            <strong>
              {heard.verdict === "missing"
                ? "¡Te falta!"
                : heard.verdict === "owned"
                  ? "Ya lo tienes"
                  : "Tienes " +
                    extras(counts[card.id]) +
                    (counts[card.id] === 2 ? " repe" : " repes")}
            </strong>
            <span>
              {cardLabel(card)}
              {heard.repeated
                ? " · Ya está apuntado"
                : heard.verdict === "missing" && !goal.has(card.id)
                  ? " · Opcional"
                  : ""}
            </span>
          </div>
        ) : options.length > 1 ? (
          <div className="verdict-card">
            <strong>{options.length === 2 ? "¿Cuál de los dos?" : "Elige equipo o serie"}</strong>
          </div>
        ) : code ? (
          <div className="verdict-card">
            <b>{code}</b>
            <strong>{club || picker ? "No está en esta selección" : "No existe en esta colección"}</strong>
          </div>
        ) : (
          <div className="verdict-card">
            <span>
              {club ? "Toca el número que diga tu amigo." : "Escribe cada número que diga tu amigo. La app te dirá si te falta."}
            </span>
          </div>
        )}
      </div>
  );
  return (
    <section data-club={club} className="workflow patio" data-verdict={heard?.verdict}>
      <button
        className="link"
        onClick={() => setPatio({ ...patio, open: false })}
      >
        <ArrowLeft size={18} />
        Volver a Cambiar
      </button>
      <div className={club ? "sr-only" : "row"}>
        <h1>Modo patio</h1>
        <Megaphone size={28} />
      </div>
      {picker}
      {club && verdict}
      <ClubPicker compact cards={catalog.cards} club={club} choose={value => {
        setClub(value);
        setNumber("");
        setPatio({ ...patio, heard: undefined, code: "" });
      }} tap={card => answer(hearCard(patio, card, counts, basket.take), false)} />
      <form
        className="row gap"
        onSubmit={(e) => {
          e.preventDefault();
          if (number.trim())
            answer(hear(patio, pool, counts, number, basket.take));
        }}
      >
        <div className="search flex items-center">
          <input
            ref={input}
            autoFocus={!catalog.cards.some(c => c.club)}
            aria-label="Número que dice tu amigo"
            inputMode={picker || club ? "text" : "numeric"}
            enterKeyHint="next"
            placeholder="Número"
            autoComplete="off"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
          <button
            type="button"
            className="bis"
            disabled={!/^\d+$/.test(number)}
            onClick={() => {
              setNumber(number + " BIS");
              input.current?.focus();
            }}
          >
            BIS
          </button>
        </div>
        <button className="primary" disabled={!number.trim()}>
          Siguiente
          <ArrowRight size={18} />
        </button>
      </form>
      {!club && verdict}
      {options.length > 1 && (
        <div className="variants">
          {options.map((option) => (
            <button key={option.id} onClick={() => choose(option)}>
              <b>{option.code}</b>
              {cardLabel(option)}
            </button>
          ))}
        </div>
      )}
      <h2>Me sirven ({wanted.length})</h2>
      {wanted.length ? (
        <>
          <div className="wanted">
            {wanted.map((id) => {
              const item = catalog.cards.find((c) => c.id === id);
              return (
                item && (
                  <button
                    key={id}
                    aria-label={"Quitar " + item.code + (item.section ? " de " + item.section : "") + " de la lista"}
                    onClick={() =>
                      setPatio({
                        ...patio,
                        wanted: wanted.filter((w) => w !== id),
                      })
                    }
                  >
                    {item.code}{item.section && " · " + item.section}
                    <X size={15} />
                  </button>
                )
              );
            })}
          </div>
          <p className="hint">Estos cromos pasarán a Recibo. Quita los que no te dé.</p>
          <div className="actions">
            <button onClick={() => setPatio({ ...emptyPatio, open: true })}>
              Vaciar
            </button>
            <button className="primary" onClick={finish}>
              {nextStep.label} <ArrowRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <p className="hint">Aquí se apuntarán solos los que te faltan.</p>
      )}
    </section>
  );
}
