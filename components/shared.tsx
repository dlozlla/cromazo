import { useId, useRef } from "react";
import {
  CircleCheck,
  CircleDashed,
  Copy,
  Search,
  X,
  Undo2,
} from "lucide-react";
import {
  extras,
  quantityFilters,
  type Counts,
  type Card,
  type Filter,
} from "../domain/catalog";
import type { Album, Command, Change } from "../domain/inventory";
import type { Scope } from "../application/repository";
import type { useSections } from "./SeasonPicker";
export type ScreenProps = {
  sections: ReturnType<typeof useSections>;
  scope: Scope;
  album: Album;
  busy: boolean;
  save: (command: Command, message: string) => Promise<boolean>;
};
export function SearchBox({
  value,
  onChange,
  numeric = false,
}: {
  value: string;
  onChange: (s: string) => void;
  numeric?: boolean;
}) {
  return (
    <div className="search flex items-center">
      <Search size={20} aria-hidden />
      <input
        type="text"
        inputMode={numeric ? "numeric" : "search"}
        autoComplete="off"
        enterKeyHint="search"
        aria-label="Buscar cromo"
        placeholder={numeric ? "Número de cromo" : "Número o nombre"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          className="square"
          aria-label="Borrar búsqueda"
          onClick={() => onChange("")}
        >
          <X size={18} />
        </button>
      )}
      <button
        className="bis"
        aria-label="BIS"
        aria-pressed={/bis$/i.test(value)}
        disabled={!/^\d+\s*(bis)?$/i.test(value)}
        onClick={() =>
          onChange(
            /bis$/i.test(value)
              ? value.replace(/\s*bis$/i, "")
              : value.trim() + " BIS",
          )
        }
      >
        BIS
      </button>
    </div>
  );
}
export function CardInfo({
  card,
  q,
  optional = false,
}: {
  card: Card;
  q: number;
  optional?: boolean;
}) {
  const Icon = q === 0 ? CircleDashed : q === 1 ? CircleCheck : Copy;
  return (
    <>
      <span className="number" data-long={card.code.length > 3 && !card.variant}>
        {card.code.split(" ")[0]}
        {card.variant && <small> {card.variant}</small>}
      </span>
      <div className="info min-w-0 flex-1">
        <strong>{card.name}</strong>
        {(card.release || card.section) && (
          <small className="card-detail">
            {[
              !card.name.includes(card.team) && card.team,
              card.series !== "Equipo" &&
                card.series !== "Inicial" &&
                card.series !== "Estadios" &&
                !card.name.includes(card.series) &&
                card.series,
              optional && "Opcional",
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        )}
        <span
          className={"status " + (!q ? "missing" : q === 1 ? "owned" : "spare")}
        >
          <Icon size={15} strokeWidth={2.6} />
          {!q
            ? optional
              ? "No lo tengo"
              : "Me falta"
            : q === 1
              ? "Tengo una"
              : extras(q) + " repe" + (q === 2 ? "" : "s")}
        </span>
      </div>
    </>
  );
}
// These replace many cards at once, so they ask before reversing.
const confirmations: Partial<
  Record<Change["kind"], { title: string; detail: string }>
> = {
  setup: {
    title: "¿Deshacer el alta de colección?",
    detail:
      "Los cromos de la última alta volverán a las cantidades que tenían antes de guardarla.",
  },
  import: {
    title: "¿Deshacer la copia recuperada?",
    detail: "Tu álbum volverá a como estaba antes de recuperar la copia.",
  },
};
export function Undo({
  album,
  save,
  busy,
  kind,
}: { kind: Change["kind"] } & ScreenProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const title = useId();
  const description = useId();
  const last = album.undo[kind];
  if (!last) return null;
  const operation = last.operation;
  const confirmation = confirmations[kind];
  const undo = () =>
    save(
      { kind: "undo", target: kind, operation },
      "Hecho. Cantidades restauradas.",
    );
  return (
    <>
      <button
        className="link"
        disabled={busy}
        onClick={() => {
          if (confirmation) {
            dialog.current?.showModal();
            cancel.current?.focus();
          } else {
            void undo();
          }
        }}
      >
        <Undo2 size={17} />
        Deshacer
        {kind === "pack"
          ? " último sobre"
          : kind === "trade"
            ? " cambio"
            : kind === "setup"
              ? " alta de colección"
              : kind === "import"
                ? " copia recuperada"
                : ""}
      </button>
      {confirmation && (
        <dialog
          ref={dialog}
          className="undo-dialog"
          aria-labelledby={title}
          aria-describedby={description}
        >
          <h2 id={title}>{confirmation.title}</h2>
          <p id={description}>{confirmation.detail}</p>
          <div className="undo-options">
            <button
              type="button"
              ref={cancel}
              onClick={() => dialog.current?.close()}
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                dialog.current?.close();
                void undo();
              }}
            >
              Sí, deshacer
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
export function Empty({ searched }: { searched: boolean }) {
  return (
    <p className="empty">
      {searched
        ? "No está en esta colección. Comprueba el número o el nombre."
        : "No hay cromos con estos filtros."}
    </p>
  );
}
export function sum(counts: Counts) {
  return Object.values(counts).reduce((a, b) => a + b, 0);
}

export function QuantityTabs({
  value,
  onChange,
}: {
  value: Filter;
  onChange: (filter: Filter) => void;
}) {
  return (
    <div className="tabs album-tabs">
      {quantityFilters.map((filter) => (
        <button
          key={filter}
          aria-pressed={filter === value}
          onClick={() => onChange(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
