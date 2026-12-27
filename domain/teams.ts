export const teamCodes: Record<string, string> = {
  "RC Deportivo": "DEP",
  "Málaga CF": "MAL",
  "Racing de Santander": "RAC",
  "D. Alavés": "ALA",
  "Athletic Club": "ATH",
  "Atlético de Madrid": "ATM",
  "FC Barcelona": "BAR",
  "Real Betis": "BET",
  "RC Celta": "CEL",
  "Elche CF": "ELC",
  "RCD Espanyol": "ESP",
  "Getafe CF": "GET",
  "Girona FC": "GIR",
  "Levante UD": "LEV",
  "Real Madrid": "RMA",
  "RCD Mallorca": "MLL",
  "CA Osasuna": "OSA",
  "Real Oviedo": "OVI",
  "Rayo Vallecano": "RAY",
  "Real Sociedad": "RSO",
  "Sevilla FC": "SEV",
  "Valencia CF": "VAL",
  "Villarreal CF": "VIL",
};

function fold(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const aliases = new Map<string, string>([
  ["barcelona", "BAR"], ["atletico", "ATM"], ["madrid", "RMA"],
  ["betis", "BET"], ["alaves", "ALA"], ["athletic", "ATH"],
  ["celta", "CEL"], ["deportivo", "DEP"], ["elche", "ELC"],
  ["espanyol", "ESP"], ["getafe", "GET"], ["levante", "LEV"],
  ["malaga", "MAL"], ["osasuna", "OSA"], ["racing", "RAC"],
  ["rayo", "RAY"], ["sevilla", "SEV"], ["valencia", "VAL"],
  ["villarreal", "VIL"],
]);
for (const [name, code] of Object.entries(teamCodes)) {
  aliases.set(fold(name), code);
  aliases.set(fold(code), code);
}

// One club per line. Never guess the club for an unqualified number.
export function teamLine(line: string) {
  if (/^\s*[a-z]{3}:\d/i.test(line)) return;
  const match = line.trim().match(/^([^\d:,]+?)(?:\s*[:,]\s*|\s+)(\d.*)$/);
  const club = match && aliases.get(fold(match[1].trim().replace(/\s+/g, " ")));
  return match && club ? { club, rest: match[2] } : undefined;
}
