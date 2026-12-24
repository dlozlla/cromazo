import { calendarDay } from "../domain/week";
import { matchingTeams, type Catalog } from "../domain/catalog";

// Fictional opponents and times for the offline UI trial. No season data.
export function sampleFixtures(catalog: Catalog, monday: Date) {
  const teams = matchingTeams(catalog.cards, "");
  const week = Math.floor(
    Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate()) /
      604800000,
  );
  if (teams.length >= 6 && teams.length % 2 === 0) {
    // Pair each club once. Rotate the away side for the next demo week.
    const half = teams.length / 2;
    return teams.slice(0, half).map((home, index) => {
      const kickoff = calendarDay(
        monday,
        index === 0 ? 4 : index <= half / 2 ? 5 : 6,
      );
      kickoff.setHours(
        index === 0 ? 20 : 12 + 2 * ((index - 1) % (half / 2)),
        0,
      );
      return {
        home,
        away: teams[half + ((((week + index) % half) + half) % half)],
        kickoff,
      };
    });
  }
  const guests =
    catalog.id === "liga"
      ? ["Valencia CF", "Sevilla FC", "FC Barcelona", "Athletic Club"]
      : ["Equipo Río", "Equipo Mar", "Equipo Norte", "Equipo Sur"];
  const rotate = (index: number) => guests[(week + index) % guests.length];
  const schedule = [
    { day: 4, hour: 20, minute: 30, home: teams[0], away: rotate(0) },
    { day: 5, hour: 16, minute: 15, home: rotate(1), away: teams[1] },
    { day: 6, hour: 18, minute: 30, home: rotate(2), away: rotate(3) },
  ];
  return schedule.flatMap(({ day, hour, minute, home, away }) => {
    if (!home || !away) return [];
    const kickoff = calendarDay(monday, day);
    kickoff.setHours(hour, minute);
    return [{ kickoff, home, away }];
  });
}
