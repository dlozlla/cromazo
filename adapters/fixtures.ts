import { calendarDay } from "../domain/week";
import { matchingTeams, type Catalog } from "../domain/catalog";

// Fictional opponents and times for the two test collections only.
export function sampleFixtures(catalog: Catalog, monday: Date) {
  const teams = matchingTeams(catalog.cards, "");
  const week = Math.floor(
    Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate()) /
      604800000,
  );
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
