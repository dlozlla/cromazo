import { describe, it, expect } from "vitest";
import { catalogs } from "../../adapters/catalogs";
import { apply, type Album } from "../../domain/inventory";
import { setupPreview } from "../../domain/setup";
const { cards, goal, version } = catalogs[0];
const album: Album = {
  quantities: { vin: 1, cou: 2 },
  revision: 0,
  goal,
  catalogVersion: version,
  undo: {},
};

describe("initial album and extras", () => {
  it("counts the album copy once, preserves variants and sorts the stack by number", () => {
    const result = setupPreview([...cards].reverse(), album.quantities, {
      par: "4",
      gar: "0",
      cou: "1",
    });
    expect(result.selected.map((c) => c.code)).toEqual([
      "7",
      "7 BIS",
      "473",
      "479",
    ]);
    expect(result).toMatchObject({
      valid: true,
      total: 9,
      spare: 5,
      quantities: { par: 5, gar: 1, vin: 1, cou: 2 },
    });
    expect(result.updates).toEqual({ par: 5, gar: 1 });
  });
  it("sets the extra count without adding to previous extras and undoes the batch", () => {
    const { updates } = setupPreview(cards, album.quantities, {
      cou: "4",
      gar: "0",
    });
    const saved = apply(
      album,
      cards,
      { kind: "setup", quantities: updates },
      "batch",
    );
    expect(saved.quantities).toEqual({ vin: 1, cou: 5, gar: 1 });
    expect(setupPreview(cards, saved.quantities, { cou: "4" }).updates).toEqual(
      {},
    );
    const undone = apply(
      saved,
      cards,
      { kind: "undo", target: "setup", operation: "batch" },
      "undo",
    );
    expect(undone.quantities).toEqual({ vin: 1, cou: 2, gar: 0 });
    expect(album.quantities).toEqual({ vin: 1, cou: 2 });
  });
  it("accepts a stack of 117 distinct cards without inflating the numbers", () => {
    const sample = Array.from({ length: 117 }, (_, i) => ({
      ...cards[0],
      id: "id" + i,
      code: String(i + 1),
      number: i + 1,
    }));
    const r = setupPreview(
      sample,
      {},
      Object.fromEntries(sample.map((c) => [c.id, "0"])),
    );
    expect(r.selected).toHaveLength(117);
    expect(r.total).toBe(117);
    expect(r.spare).toBe(0);
    expect(
      Object.keys(
        apply(
          { ...album, quantities: {} },
          sample,
          { kind: "setup", quantities: r.updates },
          "op",
        ).quantities,
      ),
    ).toHaveLength(117);
  });
  it("rejects malformed or unsafe extra counts before review", () => {
    for (const raw of [
      "",
      "-2",
      "2.5",
      "1e3",
      "text",
      String(Number.MAX_SAFE_INTEGER),
    ]) {
      const r = setupPreview(cards, album.quantities, { par: raw });
      expect(r.valid).toBe(false);
      expect(r.invalid.has("par")).toBe(true);
    }
    expect(
      setupPreview(cards, album.quantities, {
        par: String(Number.MAX_SAFE_INTEGER - 1),
      }).valid,
    ).toBe(false);
  });
  it("rejects invalid batches with no partial changes or lost last copy", () => {
    for (const quantities of [
      {},
      { par: 1, vin: 0 },
      { vin: -1 },
      { vin: 1.5 },
      { vin: NaN },
      { vin: Infinity },
      { par: 1, unknown: 3 },
      { vin: Number.MAX_SAFE_INTEGER },
    ] as Record<string, number>[]) {
      expect(() =>
        apply(album, cards, { kind: "setup", quantities }, "op"),
      ).toThrow();
    }
    expect(album.quantities).toEqual({ vin: 1, cou: 2 });
  });
  it("refuses to undo across a subsequent edit to an affected card", () => {
    const saved = apply(
      album,
      cards,
      { kind: "setup", quantities: { vin: 3, gar: 1 } },
      "batch",
    );
    const edited = apply(
      saved,
      cards,
      { kind: "edit", id: "gar", delta: 1 },
      "later",
    );
    expect(() =>
      apply(
        edited,
        cards,
        { kind: "undo", target: "setup", operation: "batch" },
        "undo",
      ),
    ).toThrow();
    expect(edited.quantities.vin).toBe(3);
  });
});
