import { teamCodes } from "../domain/teams";

const colors: Record<string, string> = {
  "RC Deportivo": "#234b9a",
  "Málaga CF": "#287089",
  "Racing de Santander": "#066042",
  "D. Alavés": "#234b9a",
  "Athletic Club": "#ad1b32",
  "Atlético de Madrid": "#ad203d",
  "FC Barcelona": "#72204f",
  "Real Betis": "#066042",
  "RC Celta": "#287089",
  "Elche CF": "#1b623d",
  "RCD Espanyol": "#2650a0",
  "Getafe CF": "#104d9d",
  "Girona FC": "#ac213a",
  "Levante UD": "#722e66",
  "Real Madrid": "#583991",
  "RCD Mallorca": "#9d222e",
  "CA Osasuna": "#98233d",
  "Real Oviedo": "#234094",
  "Rayo Vallecano": "#a02835",
  "Real Sociedad": "#28599b",
  "Sevilla FC": "#a52232",
  "Valencia CF": "#89421b",
  "Villarreal CF": "#79601b",
};

export function TeamBadge({ team }: { team: string }) {
  if (!Object.hasOwn(colors, team)) return null;
  const code = teamCodes[team], color = colors[team];
  return (
    <span
      className="team-badge"
      aria-hidden="true"
      data-code={code}
      style={{ backgroundColor: color }}
    />
  );
}
