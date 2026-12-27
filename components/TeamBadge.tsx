const badges: Readonly<Record<string, readonly [string, string]>> = {
  "RC Deportivo": ["DEP", "#234b9a"],
  "Málaga CF": ["MAL", "#287089"],
  "Racing de Santander": ["RAC", "#066042"],
  "D. Alavés": ["ALA", "#234b9a"],
  "Athletic Club": ["ATH", "#ad1b32"],
  "Atlético de Madrid": ["ATM", "#ad203d"],
  "FC Barcelona": ["BAR", "#72204f"],
  "Real Betis": ["BET", "#066042"],
  "RC Celta": ["CEL", "#287089"],
  "Elche CF": ["ELC", "#1b623d"],
  "RCD Espanyol": ["ESP", "#2650a0"],
  "Getafe CF": ["GET", "#104d9d"],
  "Girona FC": ["GIR", "#ac213a"],
  "Levante UD": ["LEV", "#722e66"],
  "Real Madrid": ["RMA", "#583991"],
  "RCD Mallorca": ["MLL", "#9d222e"],
  "CA Osasuna": ["OSA", "#98233d"],
  "Real Oviedo": ["OVI", "#234094"],
  "Rayo Vallecano": ["RAY", "#a02835"],
  "Real Sociedad": ["RSO", "#28599b"],
  "Sevilla FC": ["SEV", "#a52232"],
  "Valencia CF": ["VAL", "#89421b"],
  "Villarreal CF": ["VIL", "#79601b"],
};

export function TeamBadge({ team }: { team: string }) {
  if (!Object.hasOwn(badges, team)) return null;
  const [code, color] = badges[team];
  return (
    <span
      className="team-badge"
      aria-hidden="true"
      data-code={code}
      style={{ backgroundColor: color }}
    />
  );
}
