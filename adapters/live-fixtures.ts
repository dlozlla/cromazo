import { byKickoff, type Fixture, type Matchday } from "../domain/fixtures";

// TheSportsDB publishes this shared key for free use. It is not a secret.
const api = "https://www.thesportsdb.com/api/v1/json/123/";
const league = "4335";
const storageKey = "cromazo.matchday-v1";
const rounds = 38;
const day = 86_400_000;

// Provider names mapped to catalog teams, plus clubs outside the 2025–26 album.
const names: Readonly<Record<string, string>> = {
  "Deportivo Alavés": "D. Alavés",
  "Athletic Bilbao": "Athletic Club",
  "Atlético Madrid": "Atlético de Madrid",
  Barcelona: "FC Barcelona",
  "Real Betis": "Real Betis",
  "Celta Vigo": "RC Celta",
  Elche: "Elche CF",
  Espanyol: "RCD Espanyol",
  Getafe: "Getafe CF",
  Girona: "Girona FC",
  Levante: "Levante UD",
  "Real Madrid": "Real Madrid",
  Mallorca: "RCD Mallorca",
  Osasuna: "CA Osasuna",
  "Real Oviedo": "Real Oviedo",
  "Rayo Vallecano": "Rayo Vallecano",
  "Real Sociedad": "Real Sociedad",
  Sevilla: "Sevilla FC",
  Valencia: "Valencia CF",
  Villarreal: "Villarreal CF",
  "Deportivo de A Coruña": "RC Deportivo",
  Málaga: "Málaga CF",
  "Racing de Santander": "Racing de Santander",
};

type Parsed = Fixture & { round: number; season: string };

function parse(event: unknown): Parsed {
  if (typeof event !== "object" || event === null)
    throw Error("Invalid fixture");
  const e = event as Record<string, unknown>;
  const text = (key: string) => {
    const value = e[key];
    if (typeof value !== "string" || !value || value.length > 80)
      throw Error("Invalid fixture field: " + key);
    return value;
  };
  if (text("idLeague") !== league) throw Error("Unexpected league");
  const round = Number(text("intRound"));
  if (!Number.isInteger(round) || round < 1 || round > rounds)
    throw Error("Invalid round");
  const season = text("strSeason");
  if (!/^\d{4}-\d{4}$/.test(season)) throw Error("Invalid season");
  let kickoff: string | null = null;
  if (e.strTimestamp && e.strPostponed !== "yes") {
    // Timestamps are UTC and omit the zone.
    const time = Date.parse(text("strTimestamp").replace(/Z?$/, "Z"));
    if (!Number.isFinite(time)) throw Error("Invalid kickoff");
    kickoff = new Date(time).toISOString();
  }
  const club = (name: string) =>
    Object.hasOwn(names, name) ? names[name] : name;
  return {
    id: text("idEvent"),
    home: club(text("strHomeTeam")),
    away: club(text("strAwayTeam")),
    kickoff,
    round,
    season,
  };
}

async function request(path: string, get: typeof fetch): Promise<Parsed[]> {
  const response = await get(api + path, {
    signal: AbortSignal.timeout(10_000),
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("Fixture service returned " + response.status);
  const data: unknown = await response.json();
  const events = (data as { events?: unknown } | null)?.events;
  if (events === null) return [];
  if (!Array.isArray(events)) throw Error("Invalid fixture response");
  return events.map(parse);
}

function middle(fixtures: Fixture[]) {
  const times = fixtures
    .flatMap((f) => (f.kickoff ? [Date.parse(f.kickoff)] : []))
    .sort((a, b) => a - b);
  return times[times.length >> 1];
}

export async function fetchMatchday(
  now = Date.now(),
  get: typeof fetch = (...args) => fetch(...args),
): Promise<Matchday> {
  const [next] = await request("eventsnextleague.php?id=" + league, get);
  if (!next) return { round: 0, updatedAt: now, fixtures: [] };
  const load = async (round: number) => {
    const list = await request(
      `eventsround.php?id=${league}&r=${round}&s=${next.season}`,
      get,
    );
    if (!list.length) throw Error("Empty round");
    return list;
  };
  let round = next.round;
  let list = await load(round);
  const start = next.kickoff ? Date.parse(next.kickoff) : now;
  // The next match can be a leftover from an old round. Find the regular one.
  if (middle(list) < start - 5 * day) {
    let low = round + 1,
      high = rounds;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (middle(await load(mid)) < now - day) low = mid + 1;
      else high = mid;
    }
    if (low <= rounds) {
      round = low;
      list = await load(round);
    }
    if (!list.some((f) => f.id === next.id)) list.push(next);
  }
  return {
    round,
    updatedAt: now,
    fixtures: list
      .map(({ id, home, away, kickoff }) => ({ id, home, away, kickoff }))
      .sort(byKickoff),
  };
}

export function savedMatchday(): Matchday | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      Number.isFinite(value?.updatedAt) &&
      Number.isInteger(value.round) &&
      Array.isArray(value.fixtures) &&
      value.fixtures.every(
        (f: Partial<Fixture> | null) =>
          typeof f?.id === "string" &&
          typeof f.home === "string" &&
          typeof f.away === "string" &&
          (f.kickoff === null || Number.isFinite(Date.parse(f.kickoff ?? ""))),
      )
    )
      return value;
  } catch {
    // Unreadable cache. Ask the service again.
  }
  return undefined;
}

export function saveMatchday(value: Matchday) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // The schedule still works for this visit.
  }
}
