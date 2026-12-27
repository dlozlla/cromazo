import { expect, test } from "vitest";
import { ligaEste, megaCracks } from "../../adapters/season";
import { lookup, stats } from "../../domain/catalog";
import { addToPack, emptyPack, packCodes } from "../../domain/pack";
import { initialProfiles, updateProfiles } from "../../domain/profiles";

for (const [album, size] of [[megaCracks, 762], [ligaEste, 663]] as const) {
  test(album.title + " counts every distinct slot and accepts its pack code", () => {
    expect(new Set(album.goal).size).toBe(size);
    expect(album.goal).toEqual(album.cards.map(c => c.id));
    const teams = album.cards.filter(c => c.series === "Equipo").map(c => c.team);
    expect(new Set(teams).size).toBe(20);
    for (const card of album.cards) {
      expect(packCodes(addToPack(emptyPack, card))).toEqual([card.club ? card.club + ":" + card.code : card.code]);
      expect(lookup(album.cards, card.code)).toContain(card);
    }
    const all = Object.fromEntries(album.goal.map(id => [id, 1]));
    expect(stats(album.goal, all).percent).toBe(100);
  });
}

test("distinguishes power variants and team-local codes", () => {
  const versions = lookup(megaCracks.cards, "1");
  expect(versions.map(c => c.code)).toEqual(["1", "1P"]);
  expect(megaCracks.cards.filter(c => /^\d+P$/.test(c.code))).toHaveLength(85);
  expect(stats(megaCracks.goal, { [versions[0].id]: 2 }).missing).toBe(761);
  expect(lookup(ligaEste.cards, "3").length).toBeGreaterThanOrEqual(20);
});

test("rejects duplicated aliases, stale changes and removing the final profile", () => {
  const [first, second] = initialProfiles;
  const change = { kind: "edit", previous: first, profile: { ...first, name: "Rayo" } } as const;
  expect(() => updateProfiles(initialProfiles, { ...change, profile: { ...first, name: " verde " } })).toThrow();
  expect(() => updateProfiles(updateProfiles(initialProfiles, change), change)).toThrow();
  expect(() => updateProfiles([second], { kind: "delete", previous: second })).toThrow();
});

test("keeps qualified numbers together across club lines and grid taps", () => {
  const raw = "Real Madrid 1 7 BIS, 1\nBarcelona 1\nATLÉTICO 1\nRMA 4\n3";
  const draft = { ...emptyPack, raw };
  const expected = ["RMA:1", "RMA:7 BIS", "RMA:1", "BAR:1", "ATM:1", "RMA:4", "3"];
  expect(packCodes(draft)).toEqual(expected);
  const added = addToPack(draft, ligaEste.cards[0]);
  expect(packCodes(added)).toEqual([...expected, "ALA:1"]);
  expect(lookup(ligaEste.cards, "RMA:7 BIS").map(c => c.name)).toEqual(["Konaté"]);
  expect(lookup(ligaEste.cards, "RMA:7")).toHaveLength(2);
  expect(lookup(ligaEste.cards, "XYZ:1")).toHaveLength(0);
  expect(lookup(megaCracks.cards, "RMA:1")).toHaveLength(0);
  expect(lookup(ligaEste.cards, "BAR:1")).toHaveLength(1);
});

test("partitions the MegaCracks goal without dropping special entries", () => {
  const groups = new Map<string | undefined, number>();
  for (const { group } of megaCracks.cards) groups.set(group, (groups.get(group) ?? 0) + 1);
  expect(Object.fromEntries(groups)).toEqual({
    "Colección principal": 525, "Paralelas Power": 85,
    "Actualizaciones y BIS": 78, "Autógrafos": 40,
    "Índices": 4, "Ediciones especiales": 30,
  });
});
