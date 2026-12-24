import { lookup, extras, type Card, type Counts } from "./catalog";

export type Change =
  | { kind: "edit"; id: string; delta: 1 | -1 }
  | { kind: "setup"; quantities: Counts }
  | { kind: "import"; quantities: Counts }
  | { kind: "pack"; ids: string[] }
  | { kind: "trade"; give: Counts; take: Counts };
export type Undo = { operation: string; before: Counts; after: Counts };
export type Album = {
  quantities: Counts;
  revision: number;
  catalogVersion: string;
  goal: string[];
  undo: Partial<Record<Change["kind"], Undo>>;
};
export type Command =
  | Change
  | { kind: "undo"; target: Change["kind"]; operation: string };
export type Entry = {
  code: string;
  options: Card[];
  card?: Card;
  status?: "Nuevo" | "Repe";
};
export function preview(
  cards: Card[],
  counts: Counts,
  codes: string[],
  choices: Record<number, string> = {},
) {
  const next = { ...counts };
  const entries = codes.map((code, i): Entry => {
    const options = lookup(cards, code);
    const card =
      options.length === 1
        ? options[0]
        : options.find((c) => c.id === choices[i]);
    if (!card) return { code, options };
    const q = next[card.id] ?? 0;
    next[card.id] = q + 1;
    return { code, options, card, status: q ? "Repe" : "Nuevo" };
  });
  return { entries, next };
}
function validate(q: number) {
  if (!Number.isSafeInteger(q) || q < 0) throw Error("Cantidad no válida.");
}
export function apply(
  album: Album,
  cards: Card[],
  cmd: Command,
  operation: string,
): Album {
  const quantities = { ...album.quantities },
    undo = { ...album.undo };
  const before: Counts = {},
    after: Counts = {};
  function write(id: string, q: number) {
    if (!cards.some((c) => c.id === id))
      throw Error("El cromo no está en esta colección.");
    validate(q);
    before[id] ??= quantities[id] ?? 0;
    quantities[id] = after[id] = q;
  }
  if (cmd.kind === "undo") {
    const record = undo[cmd.target];
    if (!record || record.operation !== cmd.operation)
      throw Error("Ya no se puede deshacer.");
    for (const [id, q] of Object.entries(record.before)) {
      if (record.after[id] !== quantities[id])
        throw Error("Ese cromo ha cambiado. Revisa tu álbum.");
      write(id, q);
    }
    delete undo[cmd.target];
  } else {
    if (cmd.kind === "edit") {
      if (Math.abs(cmd.delta) !== 1) throw Error("Ajuste no válido.");
      write(cmd.id, (quantities[cmd.id] ?? 0) + cmd.delta);
    } else if (cmd.kind === "setup") {
      const updates = Object.entries(cmd.quantities);
      if (!updates.length) throw Error("No hay cambios que guardar.");
      for (const [id, quantity] of updates) {
        if (quantity < 1) throw Error("Conserva la copia del álbum.");
        write(id, quantity);
      }
      validate(Object.values(quantities).reduce((sum, q) => sum + q, 0));
    } else if (cmd.kind === "import") {
      // A backup replaces the album, so importing it twice never adds copies.
      if (!Object.keys(cmd.quantities).length)
        throw Error("Esta copia no tiene cromos.");
      const ids = new Set([
        ...Object.keys(quantities),
        ...Object.keys(cmd.quantities),
      ]);
      for (const id of ids) {
        const q = cmd.quantities[id] ?? 0;
        if (q !== (quantities[id] ?? 0)) write(id, q);
      }
      if (!Object.keys(after).length)
        throw Error("Tu álbum ya es igual que la copia.");
      validate(Object.values(quantities).reduce((sum, q) => sum + q, 0));
    } else if (cmd.kind === "pack") {
      if (!cmd.ids.length) throw Error("Añade algún cromo.");
      for (const id of cmd.ids) write(id, (quantities[id] ?? 0) + 1);
    } else {
      // One empty side is a gift. The UI asks for confirmation first.
      if (!Object.keys(cmd.give).length && !Object.keys(cmd.take).length)
        throw Error("Elige qué das o qué recibes.");
      for (const [id, q] of Object.entries(cmd.give)) {
        validate(q);
        if (!q || q > extras(quantities[id] ?? 0))
          throw Error("No puedes dar tu última copia.");
        write(id, quantities[id] - q);
      }
      for (const [id, q] of Object.entries(cmd.take)) {
        validate(q);
        if (!q || cmd.give[id]) throw Error("Revisa los cromos del cambio.");
        write(id, (quantities[id] ?? 0) + q);
      }
    }
    undo[cmd.kind] = { operation, before, after };
  }
  return { ...album, quantities, undo, revision: album.revision + 1 };
}
