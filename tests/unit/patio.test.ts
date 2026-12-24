import { describe, expect, it } from "vitest";
import { laLiga } from "../../adapters/catalogs";
import { apply, type Album } from "../../domain/inventory";
import { emptyPatio, hear, hearCard } from "../../domain/patio";

const { cards } = laLiga;
const id = (code: string) => cards.find((c) => c.code === code)!.id;
const counts = { [id("45")]: 1, [id("310")]: 3 };

describe("patio mode", () => {
  it("lists missing cards once and leaves owned cards out", () => {
    let patio = hear(emptyPatio, cards, counts, "88");
    expect(patio.heard).toMatchObject({ verdict: "missing", repeated: false });
    patio = hear(patio, cards, counts, "45");
    expect(patio.heard?.verdict).toBe("owned");
    patio = hear(patio, cards, counts, "310");
    expect(patio.heard?.verdict).toBe("spare");
    patio = hear(patio, cards, counts, "88");
    expect(patio.heard).toMatchObject({ verdict: "missing", repeated: true });
    expect(patio.wanted).toEqual([id("88")]);
    expect(hear(emptyPatio, cards, counts, "88", { [id("88")]: 1 }).wanted)
      .toEqual([]);
  });
  it("waits for a variant choice and reports unknown numbers", () => {
    const pending = hear(emptyPatio, cards, counts, "122");
    expect(pending).toMatchObject({ code: "122", wanted: [] });
    expect(pending.heard).toBeUndefined();
    const bis = cards.find((c) => c.code === "122 BIS")!;
    expect(hearCard(pending, bis, counts).wanted).toEqual([bis.id]);
    expect(hear(emptyPatio, cards, counts, "122bis").wanted).toEqual([bis.id]);
    expect(hear(emptyPatio, cards, counts, "999")).toMatchObject({
      code: "999",
      wanted: [],
    });
  });
});

describe("gifts", () => {
  const album: Album = {
    quantities: counts,
    revision: 0,
    goal: laLiga.goal,
    catalogVersion: laLiga.version,
    undo: {},
  };
  const trade = (give: object, take: object) =>
    apply(
      album,
      cards,
      { kind: "trade", give: { ...give }, take: { ...take } },
      "a",
    );
  it("allows one empty side but protects the last copy", () => {
    expect(trade({ [id("310")]: 2 }, {}).quantities[id("310")]).toBe(1);
    expect(trade({}, { [id("88")]: 1 }).quantities[id("88")]).toBe(1);
    expect(() => trade({ [id("310")]: 3 }, {})).toThrow("última copia");
    expect(() => trade({ [id("45")]: 1 }, {})).toThrow("última copia");
    expect(() => trade({}, {})).toThrow();
  });
});
