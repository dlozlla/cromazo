import { describe, expect, it, vi } from "vitest";
import { fetchMatchday } from "../../adapters/live-fixtures";
import { isProvisional, isStale } from "../../domain/fixtures";

const event = (id: string, round: number, at: string | null, extra = {}) => ({
  idEvent: id,
  idLeague: "4335",
  intRound: String(round),
  strSeason: "2026-2027",
  strHomeTeam: "Real Betis",
  strAwayTeam: "Deportivo Alavés",
  strTimestamp: at,
  strPostponed: "no",
  ...extra,
});
function service(next: unknown, round: (n: number) => unknown) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = new URL(String(input));
    const r = url.searchParams.get("r");
    return Response.json({ events: r ? round(Number(r)) : next });
  });
}
const now = Date.parse("2026-12-24T12:00:00Z");

describe("live fixtures", () => {
  it("reads kickoffs as UTC, maps teams and sorts the matchday", async () => {
    const early = event("a", 18, "2027-01-02T13:00:00", {
      strHomeTeam: "Málaga",
      strAwayTeam: "New Club",
    });
    const late = event("b", 18, "2027-01-04T20:00:00");
    const open = event("c", 18, null);
    const get = service([early], () => [open, late, early]);
    expect(await fetchMatchday(now, get)).toEqual({
      round: 18,
      updatedAt: now,
      fixtures: [
        {
          id: "a",
          home: "Málaga CF",
          away: "New Club",
          kickoff: "2027-01-02T13:00:00.000Z",
        },
        {
          id: "b",
          home: "Real Betis",
          away: "D. Alavés",
          kickoff: "2027-01-04T20:00:00.000Z",
        },
        { id: "c", home: "Real Betis", away: "D. Alavés", kickoff: null },
      ],
    });
    expect(get).toHaveBeenCalledTimes(2);
  });
  it("finds the regular round when the next match is a leftover", async () => {
    const at = (r: number) =>
      new Date(Date.UTC(2026, 7, 16 + 7 * r)).toISOString().slice(0, 19);
    const leftover = event("old", 5, "2026-12-26T20:00:00");
    const get = service([leftover], (r) => [
      event("x" + r, r, at(r)),
      event("y" + r, r, at(r)),
    ]);
    const result = await fetchMatchday(now, get);
    expect(result.round).toBe(19);
    expect(result.fixtures.map((f) => f.id)).toEqual(["old", "x19", "y19"]);
    expect(get.mock.calls.length).toBeLessThan(10);
  });
  it("reports no matchday in the summer and rejects bad data", async () => {
    expect(
      (await fetchMatchday(now, service(null, () => null))).fixtures,
    ).toEqual([]);
    const good = event("a", 18, "2027-01-02T13:00:00");
    for (const bad of [
      { ...good, idLeague: "1" },
      { ...good, strHomeTeam: 7 },
      { ...good, intRound: "99" },
      { ...good, strTimestamp: "soon" },
    ])
      await expect(fetchMatchday(now, service([bad], () => []))).rejects.toThrow();
    await expect(
      fetchMatchday(now, service([good], () => null)),
    ).rejects.toThrow();
    await expect(
      fetchMatchday(now, async () => new Response("", { status: 429 })),
    ).rejects.toThrow("429");
  });
  it("limits refreshes and flags placeholder kickoffs", () => {
    const fixture = (id: string, kickoff: string) => ({
      id,
      home: "a",
      away: "b",
      kickoff,
    });
    const soon = [fixture("a", "2027-01-02T13:00:00.000Z")];
    const day = { round: 18, updatedAt: now, fixtures: soon };
    expect(isStale(undefined, now)).toBe(true);
    expect(isStale(day, now + 3 * 3_600_000)).toBe(false);
    expect(isStale(day, now + 5 * 3_600_000)).toBe(true);
    const after = Date.parse("2027-01-02T16:00:00Z");
    expect(isStale({ ...day, updatedAt: after - 1_200_000 }, after)).toBe(true);
    const same = ["a", "b", "c"].map((id) =>
      fixture(id, "2027-04-04T15:00:00.000Z"),
    );
    expect(isProvisional(same)).toBe(true);
    expect(isProvisional([...same, ...soon])).toBe(false);
  });
});
