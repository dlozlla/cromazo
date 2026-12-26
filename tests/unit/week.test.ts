import { describe, expect, it } from "vitest";
import { startOfWeek, calendarDay } from "../../domain/week";
import { sampleFixtures } from "../../adapters/fixtures";
import { catalogs } from "../../adapters/catalogs";

describe("device-local weekly fixtures", () => {
  it("uses Monday through Sunday across a year change", () => {
    const monday = new Date(2026, 11, 28);
    expect(startOfWeek(new Date(2027, 0, 3, 23, 59))).toEqual(monday);
    expect(startOfWeek(new Date(2027, 0, 4))).toEqual(calendarDay(monday, 7));
    expect(monday).toEqual(new Date(2026, 11, 28));
  });
  it("keeps all matches in the week and rotates next week's opponents", () => {
    const monday = new Date(2026, 2, 23);
    const matches = sampleFixtures(catalogs[0], monday);
    const next = sampleFixtures(catalogs[0], calendarDay(monday, 7));
    expect(matches).toHaveLength(3);
    expect(matches.map((m) => m.kickoff.getDay())).toEqual([5, 6, 0]);
    expect(matches.map((m) => m.kickoff.getHours())).toEqual([20, 16, 18]);
    expect(
      matches.every(
        (m) => m.kickoff >= monday && m.kickoff < calendarDay(monday, 7),
      ),
    ).toBe(true);
    expect(matches[0].away).not.toEqual(next[0].away);
  });
  it("features every sample club exactly once", () => {
    for (const catalog of catalogs.filter((c) => c.sample)) {
      const names = sampleFixtures(catalog, new Date(2026, 11, 21)).flatMap(
        (m) => [m.home, m.away],
      );
      expect(new Set(names).size).toEqual(names.length);
      expect(names).toEqual(
        expect.arrayContaining(
          catalog.cards.map((c) => c.team).filter(Boolean),
        ),
      );
    }
  });
});
