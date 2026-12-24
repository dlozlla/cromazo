import { extras, type Counts } from "./catalog";

export type Side = "give" | "take";
export type Basket = Record<Side, Counts>;
export const emptyBasket: Basket = { give: {}, take: {} };

export function canAdd(basket: Basket, side: Side, id: string, owned: number) {
  return side === "give"
    ? !basket.take[id] && (basket.give[id] ?? 0) < extras(owned)
    : !basket.give[id];
}

export function adjust(
  basket: Basket,
  side: Side,
  id: string,
  delta: 1 | -1,
  owned: number,
): Basket {
  if (delta === 1 && !canAdd(basket, side, id, owned)) return basket;
  const quantity = (basket[side][id] ?? 0) + delta;
  if (quantity < 0) return basket;
  const selection = { ...basket[side] };
  if (quantity) selection[id] = quantity;
  else delete selection[id];
  return { ...basket, [side]: selection };
}
