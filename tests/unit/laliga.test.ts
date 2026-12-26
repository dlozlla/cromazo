import { describe, expect, it } from "vitest";
import data from "../../data/laliga-2025-26.json";
import { importLiga } from "../../adapters/laliga";
import { catalogs, laLiga } from "../../adapters/catalogs";
import { browse, lookup, matchingTeams, stats } from "../../domain/catalog";
import { apply, preview, type Album } from "../../domain/inventory";

const { cards, goal } = laLiga;
const byCode = (code: string) => cards.find((c) => c.code === code)!;

describe("Spanish 2025–26 catalog", () => {
  it("reconciles all three releases, teams and numbered groups", () => {
    expect(matchingTeams(cards, "")).toHaveLength(20);
    const base = cards.filter((c) => c.release === "Inicial");
    expect(base).toHaveLength(478);
    expect(base.filter((c) => !c.special)).toHaveLength(360);
    expect(cards.filter((c) => c.release === "Plus")).toHaveLength(92);
    expect(cards.filter((c) => c.release === "Estadios")).toHaveLength(20);
    expect(cards.filter((c) => !c.variant).map((c) => c.number)).toEqual(
      Array.from({ length: 522 }, (_, i) => i + 1),
    );
    expect(goal).toHaveLength(570);
    expect(byCode("475")).toMatchObject({
      name: "Carvajal",
      series: "Balón de Oro Excellence",
    });
    expect(byCode("522")).toMatchObject({
      name: "Pedri",
      team: "FC Barcelona",
    });
    expect(byCode("479").category).toBe("Entrenador");
  });
  it("cross-checks disputed variants and keeps sample identities on reimport", () => {
    expect(lookup(cards, "7").map((c) => c.name)).toEqual(["Parada", "Garcés"]);
    expect(lookup(cards, " 7bis ")).toEqual([byCode("7 BIS")]);
    for (const [code, name] of [
      ["54", "Lookman"],
      ["122", "Morente"],
      ["123", "Cepeda"],
      ["233", "Luvumbo"],
      ["334", "Guido Rodríguez"],
      ["346", "Freeman"],
    ]) {
      expect(byCode(code + " BIS").name).toBe(name);
    }
    for (const card of catalogs[0].cards)
      expect(byCode(card.code).id).toBe(card.id);
    expect(importLiga({ ...data, rows: data.rows.toReversed() })).toEqual(
      laLiga,
    );
  });
  it.each([
    [0, "par"],
    [1, "1"],
    [1, "999 BIS"],
    [1, "01"],
    [2, ""],
    [3, "Real Madrid"],
  ] as const)("rejects an invalid field %s = %s", (field, value) => {
    const draft = structuredClone(data);
    draft.rows[1][field] = value;
    expect(() => importLiga(draft)).toThrow();
  });
  it("rejects incomplete lists and mixed releases", () => {
    expect(() => importLiga({ ...data, rows: data.rows.slice(1) })).toThrow();
    expect(() => importLiga({ ...data, version: "es-2026-27-v1" })).toThrow();
  });
  it("handles ambiguous stadium numbers and repeated Plus cards", () => {
    const pack = preview(cards, {}, ["1", "1bis", "7bis", "7 BIS", "522"]);
    expect(pack.entries.map((e) => e.status)).toEqual([
      undefined,
      "Nuevo",
      "Nuevo",
      "Repe",
      "Nuevo",
    ]);
    expect(stats(goal, pack.next)).toMatchObject({
      size: 570,
      completed: 2,
      owned: 3,
      spare: 1,
      missing: 568,
    });
    expect(
      stats(goal, Object.fromEntries(goal.slice(1).map((id) => [id, 1])))
        .percent,
    ).toBeLessThan(100);
  });
  it("reaches 100% only with every initial and Plus card, even with extras", () => {
    const missing = byCode("122 BIS");
    const quantities = Object.fromEntries(
      cards.filter((c) => c.id !== missing.id).map((c) => [c.id, 2]),
    );
    const album: Album = {
      quantities,
      goal,
      revision: 0,
      undo: {},
      catalogVersion: laLiga.version,
    };
    const remaining = {
      filter: "Me faltan" as const,
      text: "",
      goal: new Set(goal),
    };
    expect(stats(goal, quantities)).toMatchObject({
      completed: 569,
      missing: 1,
      percent: 99.8,
      owned: 589,
    });
    expect(browse(cards, quantities, remaining)).toEqual([missing]);
    const full = apply(
      album,
      cards,
      { kind: "edit", id: missing.id, delta: 1 },
      "last",
    );
    expect(stats(goal, full.quantities)).toMatchObject({
      completed: 570,
      missing: 0,
      percent: 100,
    });
    const onlyRequired = Object.fromEntries(goal.map((id) => [id, 1]));
    expect(stats(goal, onlyRequired).percent).toBe(100);
    expect(browse(cards, onlyRequired, remaining)).toEqual([]);
    const undo = apply(
      full,
      cards,
      { kind: "undo", target: "edit", operation: "last" },
      "reverse",
    );
    expect(stats(goal, undo.quantities).percent).toBe(99.8);
  });
});
