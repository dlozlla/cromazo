import { teamLine } from "./teams";
import type { Card } from "./catalog";
import type { Entry } from "./inventory";

export type PackDraft = {
  raw: string;
  number: string;
  choices: Record<number, string>;
  grid: boolean;
  team: string;
  club?: string;
};

export const emptyPack: PackDraft = {
  raw: "",
  number: "",
  choices: {},
  grid: false,
  team: "",
};

function tokens(raw: string): string[] {
  // Keep a spaced BIS suffix with its number, but never cross a line break.
  return raw.match(/(?:[a-z]{3}:)?\d+[^\S\r\n]+bisb?(?=[\s,]|$)|[^\s,]+/gi) ?? [];
}
function split(raw: string): string[] {
  return raw.split(/[\r\n]+/).flatMap(line => {
    const scoped = teamLine(line);
    if (!scoped) return tokens(line);
    return tokens(scoped.rest).map(code => scoped.club + ":" + code);
  });
}

export function packCodes(draft: PackDraft) {
  const codes = split(draft.raw);
  if (draft.club) {
    for (const code of tokens(draft.number)) codes.push(draft.club + ":" + code);
  } else if (draft.number.trim()) codes.push(draft.number.trim());
  return codes;
}

// Only keep explicit variants for the part of the list that did not move.
export function editPackText(draft: PackDraft, raw: string): PackDraft {
  const before = split(draft.raw),
    after = split(raw);
  const choices: PackDraft["choices"] = {};
  for (let i = 0; i < after.length && before[i] === after[i]; i++) {
    if (draft.choices[i]) choices[i] = draft.choices[i];
  }
  const length = packCodes(draft).length;
  for (let i = before.length; i < length; i++) {
    if (draft.choices[i]) choices[after.length + i - before.length] = draft.choices[i];
  }
  return { ...draft, raw, choices };
}

export function addToPack(draft: PackDraft, card?: Card): PackDraft {
  const codes = packCodes(draft);
  // A tap on 7 explicitly selects the base card even when 7 BIS exists.
  const choices = card
    ? { ...draft.choices, [codes.length]: card.id }
    : draft.choices;
  if (card) codes.push(card.club ? card.club + ":" + card.code : card.code);
  return { ...draft, raw: codes.join(", "), number: "", choices };
}

export function removeFromPack(draft: PackDraft, index: number): PackDraft {
  const codes = packCodes(draft);
  if (index < 0 || index >= codes.length) return draft;
  codes.splice(index, 1);
  const choices: PackDraft["choices"] = {};
  codes.forEach((_, i) => {
    const choice = draft.choices[i < index ? i : i + 1];
    if (choice) choices[i] = choice;
  });
  return { ...draft, raw: codes.join(", "), number: "", choices };
}

type Group = { card: Card; count: number; isNew: boolean; last: number };
export function packSummary(entries: Entry[]) {
  const groups = new Map<string, Group>();
  let fresh = 0,
    repeats = 0;
  entries.forEach(({ card, status }, i) => {
    if (!card) return;
    if (status === "Nuevo") fresh++;
    else repeats++;
    const group = groups.get(card.id) ?? {
      card,
      count: 0,
      isNew: status === "Nuevo",
      last: i,
    };
    group.count++;
    group.last = i;
    groups.set(card.id, group);
  });
  return {
    groups,
    fresh,
    repeats,
    unresolved: entries.length - fresh - repeats,
  };
}
