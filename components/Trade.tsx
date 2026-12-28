import { cardLabel } from "../domain/catalog";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  ArrowDownUp,
  ArrowLeft,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeftRight,
  Check,
  SlidersHorizontal,
  Gift,
  Megaphone,
  ChevronRight,
} from "lucide-react";
import { browse, extras, type Filter } from "../domain/catalog";
import {
  CardInfo,
  Empty,
  SearchBox,
  sum,
  Undo,
  type ScreenProps,
} from "./shared";

import {
  adjust,
  canAdd,
  emptyBasket,
  type Basket,
  type Side,
} from "../domain/trade";
import type { Patio } from "../domain/patio";
import { PatioMode } from "./Patio";

export function Trade(
  props: ScreenProps & {
    basket: Basket;
    setBasket: Dispatch<SetStateAction<Basket>>;
    patio: Patio;
    setPatio: Dispatch<SetStateAction<Patio>>;
  },
) {
  const {
    album,
    scope: { catalog },
    save,
    busy,
  } = props;
  const [text, search] = useState(""),
    [filter, setFilter] = useState<Filter>("Todos");
  const [min, setMin] = useState(""),
    [max, setMax] = useState(""),
    [desc, reverse] = useState(false),
    [range, showRange] = useState(false);
  const { basket, setBasket } = props;
  const { give, take } = basket;
  const [review, setReview] = useState(false);
  const counts = album.quantities;
  const goal = new Set(album.goal);
  const { visible, picker } = props.sections;
  const cards = browse(visible, counts, {
    goal,
    filter,
    text,
    min: min ? Number(min) : undefined,
    max: max ? Number(max) : undefined,
    descending: desc,
  });
  const outgoing = sum(give),
    incoming = sum(take);
  const invalid = Object.keys(give).some(
    (id) => give[id] > extras(counts[id] ?? 0),
  );
  const ready = outgoing + incoming > 0 && !invalid;
  const gift = ready && (!outgoing || !incoming);
  const dialog = useRef<HTMLDialogElement>(null);
  const cancelGift = useRef<HTMLButtonElement>(null);
  const cromos = (n: number) => n + (n === 1 ? " cromo" : " cromos");
  function showCart(open: boolean) {
    setReview(open);
    window.scrollTo(0, 0);
  }
  function reset() {
    setBasket(emptyBasket);
    showCart(false);
  }
  function change(side: Side, id: string, delta: 1 | -1) {
    setBasket((previous) => adjust(previous, side, id, delta, counts[id] ?? 0));
  }
  async function confirm() {
    if (
      await save(
        { kind: "trade", give, take },
        gift ? "¡Regalo guardado!" : "¡Cambio guardado!",
      )
    )
      reset();
  }
  function chooseSpareCards() {
    props.sections.reset();
    search("");
    setMin("");
    setMax("");
    showRange(false);
    setFilter("Repes");
    window.scrollTo(0, 0);
  }
  if (props.patio.open && !review) {
    const hasSpare = catalog.cards.some(({ id }) =>
      canAdd(basket, "give", id, counts[id] ?? 0),
    );
    const nextStep = hasSpare
      ? { label: "Elegir qué doy", run: chooseSpareCards }
      : { label: "Revisar cambio", run: () => showCart(true) };
    return <PatioMode {...props} nextStep={nextStep} />;
  }
  if (review) {
    return (
      <section className="panel workflow cart">
        <button
          className="link"
          disabled={busy}
          onClick={() => showCart(false)}
        >
          <ArrowLeft size={20} />
          Seguir cambiando
        </button>
        <h1>Revisar cambio</h1>
        {(["give", "take"] as const).map((side) => {
          const selection = basket[side];
          const label = side === "give" ? "Doy" : "Recibo";
          const total = sum(selection);
          return (
            <section key={side} className="list">
              <h2 aria-live="polite">
                {label} ({total})
              </h2>
              {!total && (
                <p className="empty">
                  {side === "give"
                    ? "Elige qué repes das."
                    : "Elige qué cromos recibes."}
                </p>
              )}
              {catalog.cards
                .filter((c) => selection[c.id])
                .map((card) => {
                  const { id, code } = card;
                  const n = selection[id],
                    owned = counts[id] ?? 0;
                  const over = side === "give" && n > extras(owned);
                  const remaining = owned + (side === "give" ? -n : n);
                  return (
                    <article
                      className="card"
                      key={id}
                      aria-label={label + " " + code}
                    >
                      <div className="info min-w-0 flex-1">
                        <strong>
                          {code} · {cardLabel(card)}
                        </strong>
                        <span className={over ? "warning" : "status missing"}>
                          {over
                            ? "No quedan suficientes repes"
                            : remaining === 1
                              ? "Te quedará 1"
                              : "Te quedarán " + remaining}
                        </span>
                      </div>
                      <div className="stepper">
                        <button
                          disabled={busy}
                          aria-label={"Restar " + label + " " + code}
                          onClick={() => change(side, id, -1)}
                        >
                          {n === 1 ? <Trash2 size={18} /> : <Minus size={19} />}
                        </button>
                        <b>{n}</b>
                        <button
                          disabled={busy || !canAdd(basket, side, id, owned)}
                          aria-label={"Sumar " + label + " " + code}
                          onClick={() => change(side, id, 1)}
                        >
                          <Plus size={19} />
                        </button>
                      </div>
                    </article>
                  );
                })}
            </section>
          );
        })}
        <div className="actions">
          <button disabled={busy} onClick={reset}>
            Cancelar
          </button>
          <button
            className="primary"
            disabled={!ready || busy}
            onClick={() => {
              if (gift) {
                dialog.current?.showModal();
                cancelGift.current?.focus();
              } else void confirm();
            }}
          >
            {gift ? <Gift size={18} /> : <Check size={18} />}
            {gift ? "Es un regalo" : "Confirmar cambio"}
          </button>
        </div>
        <dialog
          ref={dialog}
          className="undo-dialog gift"
          aria-labelledby="gift-title"
        >
          <h2 id="gift-title">
            {outgoing ? "¿Seguro que lo regalas?" : "¿Te lo regalan?"}
          </h2>
          <p>
            {outgoing
              ? "Das " + cromos(outgoing) + " y no recibes nada."
              : "Recibes " + cromos(incoming) + " y no das nada."}
          </p>
          <div className="undo-options">
            <button
              type="button"
              ref={cancelGift}
              onClick={() => dialog.current?.close()}
            >
              Todavía no
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                dialog.current?.close();
                void confirm();
              }}
            >
              Sí, es un regalo
            </button>
          </div>
        </dialog>
      </section>
    );
  }
  return (
    <section className="panel workflow trade">
      <div className="row">
        <h1>Cambiar</h1>
        <ArrowLeftRight size={28} />
      </div>
      <button
        className="patio-start"
        onClick={() => {
          props.setPatio({ ...props.patio, open: true });
          window.scrollTo(0, 0);
        }}
      >
        <Megaphone size={20} /> Modo patio
        {props.patio.wanted.length > 0 &&
          (props.patio.wanted.length === 1
            ? " · 1 me sirve"
            : " · " + props.patio.wanted.length + " me sirven")}
        <ChevronRight size={20} />
      </button>
      <div className="row gap">
        <SearchBox value={text} onChange={search} numeric={!picker} />
        <button
          className="square tools"
          aria-label="Rango"
          aria-expanded={range}
          aria-pressed={!!(min || max)}
          onClick={() => showRange(!range)}
        >
          <SlidersHorizontal size={19} />
        </button>
        <button
          className="square tools"
          aria-label={desc ? "Orden descendente" : "Orden ascendente"}
          aria-pressed={desc}
          onClick={() => reverse(!desc)}
        >
          <ArrowDownUp size={19} />
        </button>
      </div>
      {range && (
        <div className="row gap">
          <label>
            Desde
            <input
              inputMode="numeric"
              value={min}
              onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <label>
            Hasta
            <input
              inputMode="numeric"
              value={max}
              onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
            />
          </label>
        </div>
      )}
      {picker}
      <div className="tabs">
        {(["Todos", "Me faltan", "Repes"] as Filter[]).map((f) => (
          <button
            key={f}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f === "Repes" ? "Puedo dar" : f}
          </button>
        ))}
      </div>
      <div className="row">
        <p className="hint">
          {filter === "Repes" && incoming > 0 && !outgoing
            ? "Pulsa Doy en las repes que quieras dar a cambio."
            : "Tu último cromo se queda contigo."}
        </p>
        <Undo {...props} kind="trade" />
      </div>
      <div className="list">
        {cards.map((card) => {
          const { id } = card,
            q = counts[id] ?? 0;
          return (
            <article
              className="card trade-card"
              aria-label={card.code + " " + card.name}
              key={id}
            >
              <div className="row">
                <CardInfo card={card} q={q} optional={!goal.has(card.id)} />
                <span className="quantity">Tengo {q}</span>
              </div>
              <div className="choices">
                {(["give", "take"] as const).map((side) => {
                  const giving = side === "give",
                    label = giving ? "Doy" : "Recibo";
                  const n = (giving ? give : take)[id] ?? 0;
                  const can = canAdd(basket, side, id, q);
                  return (
                    <div key={side} className="pick">
                      {n > 0 && (
                        <button
                          aria-label={"Restar " + label + " " + card.code}
                          onClick={() => change(side, id, -1)}
                        >
                          <Minus size={16} />
                        </button>
                      )}
                      <button
                        disabled={!can}
                        aria-label={label + " " + card.code}
                        onClick={() => change(side, id, 1)}
                      >
                        {label}
                        {n ? " " + n : ""}
                        <Plus size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
      {!cards.length && (
        <Empty
          searched={
            !!text &&
            !browse(catalog.cards, counts, { filter: "Todos", text }).length
          }
        />
      )}
      {outgoing + incoming > 0 && (
        <div className="actions review">
          <button onClick={reset}>Cancelar</button>
          <button className="primary" onClick={() => showCart(true)}>
            <ShoppingCart size={19} />
            Revisar · Doy {outgoing} · Recibo {incoming}
          </button>
        </div>
      )}
    </section>
  );
}
