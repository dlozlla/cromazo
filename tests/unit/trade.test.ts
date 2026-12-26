import { describe, expect, it } from "vitest";
import { catalogs } from "../../adapters/catalogs";
import { adjust, canAdd, emptyBasket } from "../../domain/trade";
import { browse, matchingTeams, type Filter } from "../../domain/catalog";

const cards = catalogs[0].cards;
describe("team shortcuts", () => {
  it("uses only the current catalog and normalizes partial names", () => {
    expect(matchingTeams(cards, " alaVes ")).toEqual(["D. Alavés"]);
    expect(matchingTeams(cards, "mad")).toEqual(["Real Madrid"]);
    expect(matchingTeams(cards, "unknown")).toEqual([]);
    expect(matchingTeams(catalogs[1].cards, "mad")).toEqual([]);
  });
  it("includes singles and duplicates in owned and isolates extras within a team", () => {
    const codes = (filter: Filter) =>
      browse(
        cards,
        { par: 1, cou: 2, vin: 2 },
        { filter, text: "", team: "D. Alavés" },
      ).map((c) => c.code);
    expect(codes("Todos")).toEqual(["7", "7 BIS", "479"]);
    expect(codes("Tengo")).toEqual(["7", "479"]);
    expect(codes("Repes")).toEqual(["479"]);
    expect(codes("Me faltan")).toEqual(["7 BIS"]);
  });
});
describe("trade basket", () => {
  it("adds and removes without spending the protected copy or mutating previous selections", () => {
    const one = adjust(emptyBasket, "give", "par", 1, 3);
    const two = adjust(one, "give", "par", 1, 3);
    expect(adjust(two, "give", "par", 1, 3)).toEqual(two);
    expect(canAdd(two, "take", "par", 3)).toBe(false);
    expect(adjust(two, "give", "par", -1, 3)).toEqual(one);
    expect(adjust(one, "give", "par", -1, 3)).toEqual(emptyBasket);
    expect(one.give).toEqual({ par: 1 });
    expect(emptyBasket.give).toEqual({});
  });
  it("edits either side independently and removes zero quantities", () => {
    const given = adjust(emptyBasket, "give", "cou", 1, 2);
    const both = adjust(given, "take", "gar", 1, 0);
    expect(adjust(both, "take", "gar", -1, 0)).toEqual(given);
    const partial = adjust(both, "give", "cou", -1, 2);
    expect(partial).toEqual({ give: {}, take: { gar: 1 } });
    expect(adjust(partial, "give", "cou", -1, 2)).toEqual(partial);
    expect(adjust(both, "take", "gar", 1, 0).take.gar).toBe(2);
  });
});
