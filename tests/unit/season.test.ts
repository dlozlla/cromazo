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
      expect(packCodes(addToPack(emptyPack, card))).toEqual([card.code]);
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
