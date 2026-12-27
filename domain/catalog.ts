export type Card = {
  id: string;
  code: string;
  number?: number;
  variant: string;
  order: number;
  name: string;
  team: string;
  series: string;
  category: string;
  special: boolean;
  section?: string;
  club?: string;
  group?: string;
  release?: "Inicial" | "Plus" | "Estadios";
};
export type Catalog = {
  id: string;
  edition: string;
  version: string;
  title: string;
  cards: Card[];
  goal: string[];
  sample?: boolean;
};
export function cardLabel(card: Card) {
  return card.section ? card.section + " · " + card.name : card.name;
}
export function normalize(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}
export function lookup(cards: Card[], code: string) {
  const scoped = normalize(code).match(/^([A-Z]{3}):(.+)$/);
  const key = scoped?.[2] ?? normalize(code);
  if (scoped) cards = cards.filter(c => c.club === scoped[1]);
  return cards.filter(
    (c) =>
      normalize(c.code) === key ||
      (c.number !== undefined && String(c.number) === key),
  );
}
export function displayPercent(value: number) {
  return String(value).replace(".", ",") + "%";
}
export type Counts = Record<string, number>;
export const extras = (quantity: number) => Math.max(0, quantity - 1);
export function stats(goal: string[], counts: Counts) {
  const values = Object.values(counts);
  const completed = goal.filter((id) => counts[id] > 0).length;
  return {
    size: goal.length,
    completed,
    missing: goal.length - completed,
    percent: goal.length
      ? Math.round((completed * 1000) / goal.length) / 10
      : 0,
    owned: values.filter((q) => q > 0).length,
    total: values.reduce((a, b) => a + b, 0),
    duplicateTypes: values.filter((q) => q > 1).length,
    spare: values.reduce((a, q) => a + extras(q), 0),
  };
}
export const quantityFilters = [
  "Todos",
  "Me faltan",
  "Tengo",
  "Repes",
] as const;
export type Filter = (typeof quantityFilters)[number];
export type Query = {
  text: string;
  filter: Filter;
  team?: string;
  series?: string;
  category?: string;
  special?: boolean;
  max?: number;
  min?: number;
  descending?: boolean;
  goal?: ReadonlySet<string>;
};
const folded = (v: string) =>
  normalize(v)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
export function groupByTeam(cards: Card[]) {
  const groups = new Map<string, Card[]>();
  for (const card of cards) {
    const name = card.section || card.team || "Sin equipo";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(card);
  }
  return Array.from(groups);
}

export function matchingTeams(cards: Card[], text: string) {
  const search = folded(text);
  return [...new Set(cards.map((card) => card.team))]
    .filter((name) => name && folded(name).includes(search))
    .sort((a, b) => a.localeCompare(b, "es"));
}
export function browse(cards: Card[], counts: Counts, query: Query) {
  const {
    text,
    filter,
    team,
    series,
    category,
    special,
    min,
    max,
    descending,
  } = query;
  const term = folded(text);
  const exact = new Set(term ? lookup(cards, text) : []);
  return cards
    .filter((c) => {
      const q = counts[c.id] ?? 0;
      if (
        (filter === "Me faltan" &&
          (q !== 0 || (query.goal && !query.goal.has(c.id)))) ||
        (filter === "Repes" && q < 2) ||
        (filter === "Tengo" && !q)
      )
        return false;
      if (
        (team && c.team !== team) ||
        (series && c.series !== series) ||
        (category && c.category !== category) ||
        (special && !c.special)
      )
        return false;
      if (
        (min !== undefined && (c.number === undefined || c.number < min)) ||
        (max !== undefined && (c.number === undefined || c.number > max))
      )
        return false;
      return !term || exact.has(c) || folded(c.name).includes(term);
    })
    .sort((a, b) => (a.order - b.order) * (descending ? -1 : 1));
}
