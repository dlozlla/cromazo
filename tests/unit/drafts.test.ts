import { afterEach, expect, test, vi } from "vitest";
import { catalogs } from "../../adapters/catalogs";
import { loadDrafts, storeDrafts } from "../../adapters/drafts";
import { emptyPack } from "../../domain/pack";
import { emptyPatio } from "../../domain/patio";
import type { Album } from "../../domain/inventory";

const scope = { profile: "Azul", catalog: catalogs[0] };
const album: Album = {
  quantities: { cou: 2 },
  revision: 1,
  undo: {},
  catalogVersion: scope.catalog.version,
  goal: scope.catalog.goal,
};
const drafts = {
  pack: { ...emptyPack, raw: "474, 7", choices: { 1: "par" } },
  basket: { give: { cou: 3 }, take: { inv: 1 } },
  patio: { ...emptyPatio, wanted: ["gar", "gar", "cou", "inv"] },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

function tab() {
  const values = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    setItem: values.set.bind(values),
    getItem: values.get.bind(values),
    removeItem: values.delete.bind(values),
  });
}

test("drops removed cards, shifts variant choices and caps outgoing extras", () => {
  tab();
  storeDrafts(scope, drafts);
  const catalog = {
    ...scope.catalog,
    version: "next",
    cards: scope.catalog.cards.filter((card) => !["mba", "inv"].includes(card.id)),
  };
  const result = loadDrafts({ ...scope, catalog }, album);
  expect(result.pack.raw).toBe("7");
  expect(result.pack.choices).toEqual({ 0: "par" });
  expect(result.basket).toEqual({ give: { cou: 1 }, take: {} });
  expect(result.patio.wanted).toEqual(["gar"]);
});

test("clears only the saved operation if reload interrupts confirmation", () => {
  tab();
  storeDrafts(scope, drafts, { kind: "pack", operation: "batch" });
  expect(loadDrafts(scope, album).pack).toEqual(drafts.pack);
  const pack = { operation: "batch", before: {}, after: { mba: 1 } };
  const result = loadDrafts(scope, { ...album, undo: { pack } });
  expect(result.pack).toEqual(emptyPack);
  expect(result.basket.take).toEqual({ inv: 1 });
});

test("a broken or unavailable tab store cannot block the album", () => {
  vi.stubGlobal("sessionStorage", { getItem: () => "{" });
  expect(loadDrafts(scope, album).pack).toEqual(emptyPack);
  expect(() => storeDrafts(scope, drafts)).not.toThrow();
});
