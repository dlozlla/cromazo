export type Fixture = {
  id: string;
  home: string;
  away: string;
  // ISO instant in UTC. Null while the kickoff is unknown or postponed.
  kickoff: string | null;
};
export type Matchday = {
  round: number;
  updatedAt: number;
  fixtures: Fixture[];
};

const hour = 3_600_000;

export function isStale(day: Matchday | undefined, now: number) {
  if (!day || day.updatedAt > now) return true;
  const last = Math.max(
    0,
    ...day.fixtures.map((f) => (f.kickoff ? Date.parse(f.kickoff) : 0)),
  );
  // Check more often once the final match has ended and a new round is due.
  const wait = last && now > last + 2 * hour ? hour / 4 : 4 * hour;
  return now - day.updatedAt > wait;
}

export function byKickoff(a: Fixture, b: Fixture) {
  return (a.kickoff ?? "9").localeCompare(b.kickoff ?? "9");
}

// Unscheduled rounds arrive with one shared placeholder time.
export function isProvisional(fixtures: Fixture[]) {
  return (
    fixtures.length > 2 && new Set(fixtures.map((f) => f.kickoff)).size === 1
  );
}
