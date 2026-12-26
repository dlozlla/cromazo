import { extras, type Card, type Counts } from "./catalog";

// A missing key leaves the stored quantity alone. A "0" selects one album copy.
export type SetupDraft = Record<string, string>;

export function setupPreview(
  cards: Card[],
  current: Counts,
  draft: SetupDraft,
) {
  const quantities = { ...current };
  const updates: Counts = {};
  const invalid = new Set<string>();
  const selected = cards
    .filter(({ id }) => current[id] > 0 || Object.hasOwn(draft, id))
    .sort(
      (a, b) =>
        (a.number ?? Infinity) - (b.number ?? Infinity) || a.order - b.order,
    );
  for (const { id } of selected) {
    const raw = draft[id];
    if (raw === undefined) continue;
    const total = 1 + Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(total)) {
      invalid.add(id);
      continue;
    }
    quantities[id] = total;
    if (total !== current[id]) updates[id] = total;
  }
  const total = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const valid = !invalid.size && Number.isSafeInteger(total);
  return {
    selected,
    quantities,
    updates,
    invalid,
    valid,
    total,
    spare: Object.values(quantities).reduce((sum, q) => sum + extras(q), 0),
  };
}
