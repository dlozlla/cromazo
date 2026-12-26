import { extras, lookup, type Card, type Counts } from "./catalog";

// Collects the missing cards a friend reads aloud. Never writes to the album.
export type Patio = {
  open: boolean;
  wanted: string[];
  code: string;
  // Set after an answer. Undefined while a variant choice is pending.
  heard?: { id: string; verdict: Verdict; repeated: boolean; turn: number };
};
export type Verdict = "missing" | "owned" | "spare";
export const emptyPatio: Patio = { open: false, wanted: [], code: "" };

export function verdictFor(owned: number): Verdict {
  return extras(owned) ? "spare" : owned ? "owned" : "missing";
}

export function hearCard(
  patio: Patio,
  card: Card,
  counts: Counts,
  selected: Counts = {},
): Patio {
  const verdict = verdictFor(counts[card.id] ?? 0);
  const repeated =
    verdict === "missing" &&
    (patio.wanted.includes(card.id) || !!selected[card.id]);
  return {
    ...patio,
    code: card.code,
    heard: {
      id: card.id,
      verdict,
      repeated,
      turn: (patio.heard?.turn ?? 0) + 1,
    },
    wanted:
      verdict === "missing" && !repeated
        ? [...patio.wanted, card.id]
        : patio.wanted,
  };
}

export function hear(
  patio: Patio,
  cards: Card[],
  counts: Counts,
  code: string,
  selected: Counts = {},
): Patio {
  const options = lookup(cards, code);
  if (options.length === 1)
    return hearCard(patio, options[0], counts, selected);
  return { ...patio, code: code.trim(), heard: undefined };
}
