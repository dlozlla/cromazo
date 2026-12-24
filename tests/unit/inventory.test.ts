import { describe, it, expect } from "vitest";
import { catalogs } from "../../adapters/catalogs";
import { browse, lookup, stats } from "../../domain/catalog";
import { apply, preview, type Album } from "../../domain/inventory";
const [liga, test] = catalogs;
const { cards } = liga;
const initial: Album = {
  quantities: { vin: 1, par: 1 },
  revision: 0,
  goal: liga.goal,
  catalogVersion: liga.version,
  undo: {},
};
describe("catalog and inventory", () => {
  it("counts unique cards and duplicate units independently", () => {
    expect(stats(["a", "b", "c", "d"], { a: 0, b: 1, c: 2, d: 3 })).toEqual({
      size: 4,
      completed: 3,
      missing: 1,
      percent: 75,
      owned: 3,
      total: 6,
      spare: 3,
      duplicateTypes: 2,
    });
    expect(stats(["a"], { a: 3, b: 1 })).toMatchObject({
      spare: 2,
      completed: 1,
      owned: 2,
      percent: 100,
    });
  });
  it.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "rejects invalid quantities %s",
    (q) => {
      expect(() =>
        apply(
          initial,
          cards,
          { kind: "trade", give: { vin: q }, take: { mba: 1 } },
          "a",
        ),
      ).toThrow();
    },
  );
  it("corrects to zero but cannot subtract again", () => {
    const cmd = { kind: "edit", id: "vin", delta: -1 } as const;
    const updated = apply(initial, cards, cmd, "a");
    expect(updated.quantities.vin).toBe(0);
    expect(() => apply(updated, cards, cmd, "b")).toThrow();
    expect(initial.quantities.vin).toBe(1);
  });
  it("previews repeated entries and reverses the complete pack", () => {
    const { entries, next } = preview(cards, initial.quantities, [
      "474",
      "473",
      "474",
    ]);
    expect(entries.map((e) => e.status)).toEqual(["Nuevo", "Repe", "Repe"]);
    expect(stats(liga.goal, next)).toMatchObject({ completed: 3, spare: 2 });
    expect(initial.quantities).toEqual({ vin: 1, par: 1 });
    const updated = apply(
      initial,
      cards,
      { kind: "pack", ids: ["mba", "vin", "mba"] },
      "pack1",
    );
    expect(updated.quantities).toEqual(next);
    const undo = { kind: "undo", target: "pack", operation: "pack1" } as const;
    const back = apply(updated, cards, undo, "reverse");
    expect(back.quantities).toMatchObject({ vin: 1, mba: 0 });
    expect(() => apply(back, cards, undo, "again")).toThrow();
    const later = apply(
      updated,
      cards,
      { kind: "edit", id: "vin", delta: 1 },
      "later",
    );
    expect(() => apply(later, cards, undo, "late")).toThrow();
  });
  it("keeps ambiguous and unknown codes unresolved and recalculates corrections", () => {
    const { entries } = preview(cards, initial.quantities, [
      "7",
      "7bis",
      "7 BIS",
      "999",
    ]);
    expect(entries.map((e) => e.options.length)).toEqual([2, 1, 1, 0]);
    expect(entries.map((e) => e.status)).toEqual([
      undefined,
      "Nuevo",
      "Repe",
      undefined,
    ]);
    const fixed = preview(cards, initial.quantities, ["7", "7 BIS"], {
      0: "gar",
    });
    expect(fixed.entries.map((e) => e.status)).toEqual(["Nuevo", "Repe"]);
    expect(fixed.next).toMatchObject({ par: 1, gar: 2 });
    expect(() =>
      apply(initial, cards, { kind: "pack", ids: ["mba", "unknown"] }, "a"),
    ).toThrow();
  });
  it("keeps inclusive limits, sort order and text identifiers", () => {
    expect(
      browse(cards, {}, { text: "", filter: "Todos", max: 200 }).map(
        (c) => c.code,
      ),
    ).toEqual(["7", "7 BIS"]);
    expect(
      browse(
        test.cards,
        {},
        { text: "", filter: "Todos", max: 200, descending: true },
      ).map((c) => c.code),
    ).toEqual(["200", "7"]);
    expect(lookup(test.cards, "7 BIS")).toHaveLength(0);
    expect(
      lookup([{ ...cards[0], code: "ABC", number: undefined }], "abc"),
    ).toHaveLength(1);
  });
  it("combines owned, team, series, category and accent-insensitive filters", () => {
    const q = {
      text: "mbappe",
      team: "Real Madrid",
      series: "Balón de Oro",
      category: "Especial",
      special: true,
    };
    expect(browse(cards, { mba: 2 }, { ...q, filter: "Tengo" })).toEqual([
      cards[3],
    ]);
    expect(browse(cards, { mba: 1 }, { ...q, filter: "Repes" })).toHaveLength(
      0,
    );
    expect(
      browse(cards, { mba: 2 }, { ...q, team: "D. Alavés", filter: "Repes" }),
    ).toHaveLength(0);
  });
  it("applies both sides or neither and protects the final copy", () => {
    const start = { ...initial, quantities: { vin: 2, par: 1 } };
    const cmd = { kind: "trade", give: { vin: 1 }, take: { inv: 1 } } as const;
    expect(apply(start, cards, cmd, "trade").quantities).toMatchObject({
      vin: 1,
      inv: 1,
    });
    expect(() =>
      apply(start, cards, { ...cmd, give: { vin: 2 } }, "trade"),
    ).toThrow();
    expect(() =>
      apply(start, cards, { ...cmd, give: { vin: 1, par: 1 } }, "trade"),
    ).toThrow();
    expect(start.quantities).toEqual({ vin: 2, par: 1 });
  });
});
