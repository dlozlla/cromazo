import { describe, expect, it } from "vitest";
import { catalogs, laLiga } from "../../adapters/catalogs";
import { createBackup, maxBackupLength, readBackup } from "../../domain/backup";
import type { Counts } from "../../domain/catalog";
import { apply, type Album } from "../../domain/inventory";

const album = (quantities: Album["quantities"]): Album => ({
  quantities,
  revision: 3,
  goal: laLiga.goal,
  catalogVersion: laLiga.version,
  undo: {},
});
const { cards } = laLiga;
const valid = JSON.parse(createBackup(laLiga, album({ par: 2 })));
const read = (changes: object) =>
  readBackup(JSON.stringify({ ...valid, ...changes }), laLiga);

describe("backup", () => {
  it("round-trips a full album, omits zeros and carries no other data", () => {
    const full = Object.fromEntries(cards.map((c, i) => [c.id, 1 + (i % 4)]));
    const text = createBackup(laLiga, album(full));
    expect(readBackup(text, laLiga)).toEqual(full);
    expect(text.length).toBeLessThan(maxBackupLength / 10);
    const small = createBackup(laLiga, album({ par: 2, ax001: 0 }));
    expect(readBackup(small, laLiga)).toEqual({ par: 2 });
    expect(Object.keys(JSON.parse(small)).sort()).toEqual([
      "app",
      "collection",
      "format",
      "quantities",
      "version",
    ]);
  });
  it("accepts an earlier catalog version whose IDs still exist", () => {
    expect(read({ version: "es-2025-26-v1" })).toEqual({ par: 2 });
  });
  it.each([
    ["another app", { app: "other" }],
    ["a newer format", { format: 2 }],
    ["another collection", { collection: catalogs[0].id }],
    ["no cards", { quantities: {} }],
    ["a list", { quantities: [1] }],
    ["an unknown card", { quantities: { nope: 1 } }],
    ["zero", { quantities: { par: 0 } }],
    ["a negative", { quantities: { par: -1 } }],
    ["a fraction", { quantities: { par: 1.5 } }],
    ["text", { quantities: { par: "2" } }],
    [
      "an unsafe total",
      { quantities: { par: Number.MAX_SAFE_INTEGER, ax001: 1 } },
    ],
  ])("rejects %s", (_, changes) => {
    expect(() => read(changes)).toThrow();
  });
  it.each(["", "null", "hola", '{"app":"cromazo"', "x".repeat(200_001)])(
    "rejects malformed text",
    (text) => {
      expect(() => readBackup(text, laLiga)).toThrow();
    },
  );
  it("replaces the album, refuses a second identical import and undoes once", () => {
    const before = album({ par: 3, ax001: 1 });
    const command = {
      kind: "import" as const,
      quantities: { par: 1, ax002: 2 },
    };
    const next = apply(before, cards, command, "a");
    expect(next.quantities).toEqual({ par: 1, ax001: 0, ax002: 2 });
    expect(() => apply(next, cards, command, "b")).toThrow("igual");
    const undone = apply(
      next,
      cards,
      { kind: "undo", target: "import", operation: "a" },
      "c",
    );
    expect(undone.quantities).toEqual({ par: 3, ax001: 1, ax002: 0 });
    expect(before.quantities).toEqual({ par: 3, ax001: 1 });
  });
  it("rejects an empty or invalid import command", () => {
    const invalid: Counts[] = [{}, { nope: 1 }, { par: -1 }, { par: 0.5 }];
    for (const quantities of invalid)
      expect(() =>
        apply(album({ par: 1 }), cards, { kind: "import", quantities }, "a"),
      ).toThrow();
  });
});
