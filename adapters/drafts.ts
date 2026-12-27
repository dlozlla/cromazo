import type { Scope } from "../application/repository";
import { extras, lookup } from "../domain/catalog";
import type { Album } from "../domain/inventory";
import { emptyPack, packCodes, type PackDraft } from "../domain/pack";
import { emptyPatio, type Patio } from "../domain/patio";
import { emptyBasket, type Basket } from "../domain/trade";

type Drafts = { pack: PackDraft; basket: Basket; patio: Patio };
type Pending = { kind: "pack" | "trade"; operation: string };
type Snapshot = {
  version: string;
  pack: PackDraft;
  basket: Basket;
  wanted: string[];
  pending?: Pending;
};

function key({ profile, catalog }: Scope) {
  return "cromazo.drafts.v1." + JSON.stringify([profile, catalog.id]);
}

export function clearDrafts(scope: Scope) {
  try {
    sessionStorage.removeItem(key(scope));
  } catch {
    // The browser has disabled session storage.
  }
}

export function storeDrafts(scope: Scope, drafts: Drafts, pending?: Pending) {
  const { pack, basket, patio } = drafts;
  try {
    if (
      !pack.raw && !pack.number && !patio.wanted.length &&
      !Object.keys(basket.give).length && !Object.keys(basket.take).length
    ) {
      sessionStorage.removeItem(key(scope));
      return;
    }
    const snapshot: Snapshot = {
      version: scope.catalog.version,
      pack,
      basket,
      wanted: patio.wanted,
      pending,
    };
    sessionStorage.setItem(key(scope), JSON.stringify(snapshot));
  } catch {
    // A blocked or full tab store must not prevent editing the album.
    clearDrafts(scope);
  }
}

function restorePack({ pack, version }: Snapshot, { catalog }: Scope) {
  if (typeof pack.raw !== "string" || typeof pack.number !== "string")
    return emptyPack;
  const choices: PackDraft["choices"] = {};
  const kept: string[] = [];
  const codes = packCodes(pack);
  codes.forEach((code, index) => {
    const id = pack.choices[index];
    if (id || version !== catalog.version) {
      const options = lookup(catalog.cards, code);
      if (!options.length || (id && !options.some((card) => card.id === id)))
        return;
    }
    if (id) choices[kept.length] = id;
    kept.push(code);
  });
  const team = catalog.cards.some((c) => (c.section || c.team || "Sin equipo") === pack.team)
    ? pack.team
    : "";
  return {
    raw: kept.length === codes.length ? pack.raw : kept.join(", "),
    number: kept.length === codes.length ? pack.number : "",
    grid: pack.grid === true,
    team,
    ...(pack.club && catalog.cards.some(c => c.club === pack.club) ? { club: pack.club } : {}),
    choices,
  };
}

export function loadDrafts(scope: Scope, album: Album): Drafts {
  const empty = { pack: emptyPack, basket: emptyBasket, patio: emptyPatio };
  try {
    const raw = sessionStorage.getItem(key(scope));
    if (!raw) return empty;
    const saved: Snapshot = JSON.parse(raw);
    // A reload can interrupt the UI reset after IndexedDB committed.
    const pending = saved.pending;
    if (pending && album.undo[pending.kind]?.operation === pending.operation) {
      if (pending.kind === "trade") saved.basket = emptyBasket;
      else saved.pack = emptyPack;
    }
    const basket: Basket = { give: {}, take: {} };
    const known = new Set(scope.catalog.cards.map((card) => card.id));
    for (const side of ["give", "take"] as const) {
      for (const [id, count] of Object.entries(saved.basket[side])) {
        if (!known.has(id) || !Number.isSafeInteger(count) || count <= 0)
          continue;
        if (side === "give") {
          const available = extras(album.quantities[id] ?? 0);
          if (available) basket.give[id] = Math.min(count, available);
        } else if (!basket.give[id]) basket.take[id] = count;
      }
    }
    const wanted = [...new Set(saved.wanted)].filter(
      (id) => known.has(id) && !album.quantities[id] && !basket.take[id],
    );
    return {
      pack: restorePack(saved, scope),
      basket,
      patio: { ...emptyPatio, wanted },
    };
  } catch {
    return empty;
  }
}
