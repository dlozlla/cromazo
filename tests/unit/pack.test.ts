import { groupByTeam } from "../../domain/catalog";
import { describe, expect, it } from "vitest";
import { catalogs } from "../../adapters/catalogs";
import { apply, preview, type Album } from "../../domain/inventory";
import {
  addToPack,
  removeFromPack,
  emptyPack,
  packCodes,
  packSummary,
  editPackText,
  type PackDraft,
} from "../../domain/pack";
const { cards, goal, version } = catalogs[0];
const [base, bis, owned, missing] = cards;
const initial: Album = {
  quantities: { vin: 2 },
  goal,
  catalogVersion: version,
  undo: {},
  revision: 0,
};
const resolve = (pack: PackDraft) =>
  preview(cards, initial.quantities, packCodes(pack), pack.choices).entries;

describe("multi-pack grid", () => {
  it("accepts mixed separators and keeps spaced BIS variants together", () => {
    const raw = " 474   7 BIS, 473\n7bis\t7  bis 474 ";
    expect(resolve({ ...emptyPack, raw }).map((entry) => entry.card?.id))
      .toEqual(["mba", "gar", "vin", "gar", "gar", "mba"]);
    expect(packCodes({ ...emptyPack, raw: "7, BIS 7\nBIS" }))
      .toEqual(["7", "BIS", "7", "BIS"]);
  });

  it("counts 60 taps, commits one batch, then undoes all ten packs", () => {
    let pack = emptyPack;
    for (let i = 0; i < 60; i++)
      pack = addToPack(pack, [base, bis, owned, missing][i % 4]);
    const entries = resolve(pack);
    expect(packSummary(entries)).toMatchObject({
      fresh: 3,
      repeats: 57,
      unresolved: 0,
    });
    expect(entries).toHaveLength(60);
    expect(initial.quantities).toEqual({ vin: 2 });
    const saved = apply(
      initial,
      cards,
      { kind: "pack", ids: entries.map((e) => e.card!.id) },
      "multi",
    );
    expect(saved.quantities).toEqual({ par: 15, gar: 15, vin: 17, mba: 15 });
    expect(saved.revision).toBe(1);
    const undone = apply(
      saved,
      cards,
      { kind: "undo", target: "pack", operation: "multi" },
      "undo",
    );
    expect(undone.quantities).toEqual({ par: 0, gar: 0, vin: 2, mba: 0 });
  });
  it("keeps base and BIS distinct through corrections and repeated taps", () => {
    const draft = [base, bis, base, owned].reduce(
      (d, c) => addToPack(d, c),
      emptyPack,
    );
    const summary = packSummary(resolve(draft));
    expect(summary.groups.get("par")).toMatchObject({
      isNew: true,
      count: 2,
      last: 2,
    });
    expect(summary.groups.get("gar")).toMatchObject({ isNew: true, count: 1 });
    expect(summary.groups.get("vin")).toMatchObject({ isNew: false, count: 1 });
    const removed = removeFromPack(draft, 0);
    expect(resolve(removed).map((e) => e.card?.id)).toEqual([
      "gar",
      "par",
      "vin",
    ]);
    expect(resolve(removed).map((e) => e.status)).toEqual([
      "Nuevo",
      "Nuevo",
      "Repe",
    ]);
    expect(packCodes(draft)).toHaveLength(4);
  });
  it("combines a pending number, explicit grid choices and pasted codes", () => {
    const typed = { ...emptyPack, raw: "474, 999", number: "473" };
    const mixed = addToPack(typed, base);
    expect(packSummary(resolve(mixed)).unresolved).toBe(1);
    const fixed = removeFromPack(mixed, 1);
    const edited = editPackText(fixed, "474, 473, 7\n7 BIS");
    expect(resolve(edited).map((e) => e.card?.id)).toEqual([
      "mba",
      "vin",
      "par",
      "gar",
    ]);
    expect(packSummary(resolve(editPackText(edited, "7, 7"))).unresolved).toBe(
      2,
    );
  });
  it("preserves the pending variant without carrying a removed choice into a new entry", () => {
    const pack = editPackText(
      { ...emptyPack, number: "7", choices: { 0: "gar" } },
      "474",
    );
    expect(resolve(pack).map((e) => e.card?.id)).toEqual(["mba", "gar"]);
    expect(packCodes(removeFromPack(pack, 1))).toEqual(["474"]);
    expect(packSummary(resolve(addToPack(pack, base)))).toMatchObject({
      fresh: 3,
      repeats: 0,
    });
  });
});

describe("catalog groups shared by setup and pack entry", () => {
  it("preserves catalog order, distinct variants and cards without a team", () => {
    expect(
      groupByTeam(cards).map(([name, squad]) => [
        name,
        squad.map((c) => c.code),
      ]),
    ).toEqual([
      ["D. Alavés", ["7", "7 BIS", "479"]],
      ["Real Madrid", ["473", "474"]],
      ["Sin equipo", ["477", "478"]],
    ]);
    expect(groupByTeam(catalogs[1].cards).map(([name]) => name)).toEqual([
      "Equipo Sol",
      "Equipo Luna",
    ]);
  });
  it("groups a synthetic 500-card catalog once per card without reordering within teams", () => {
    const large = Array.from({ length: 500 }, (_, i) => ({
      ...base,
      order: i,
      id: "id" + i,
      number: i + 1,
      code: String(i + 1),
      team: i < 480 ? "Team " + (i % 20) : "",
    }));
    const squads = groupByTeam(large);
    expect(squads).toHaveLength(21);
    expect(squads[20][1]).toHaveLength(20);
    const all = squads.flatMap(([, squad]) => squad.map((c) => c.id));
    expect(all).toHaveLength(500);
    expect(new Set(all).size).toBe(500);
    for (const [team, squad] of squads) {
      expect(squad).toEqual(
        large.filter((c) => (c.team || "Sin equipo") === team),
      );
    }
  });
});
