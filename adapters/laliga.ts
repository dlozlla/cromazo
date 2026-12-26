import type { Card, Catalog } from "../domain/catalog";

// Reviewed ranges for the Spanish 2025–26 edition. Each boundary is inclusive.
const ranges: [number, string][] = [
  [360, "Inicial"],
  [380, "¡Vamos!"],
  [387, "Guantes de Oro"],
  [396, "Kryptonita"],
  [414, "Diamantes"],
  [423, "Influencers"],
  [441, "Protas"],
  [467, "Super Cracks"],
  [468, "Card Champions"],
  [474, "Balón de Oro"],
  [475, "Balón de Oro Excellence"],
  [476, "Card Atómica"],
  [477, "Card Invencible"],
  [478, "Campeón Card"],
  [498, "Entrenadores"],
  [500, "Guantes de Oro"],
  [503, "Kryptonita"],
  [508, "Diamantes"],
  [513, "Protas"],
  [517, "Super Cracks"],
  [519, "Master Míster"],
  [520, "Card Fantástica"],
  [521, "Balón de Oro"],
  [522, "Balón de Oro · Autógrafo"],
];
const teams = [
  "D. Alavés",
  "Athletic Club",
  "Atlético de Madrid",
  "FC Barcelona",
  "Real Betis",
  "RC Celta",
  "Elche CF",
  "RCD Espanyol",
  "Getafe CF",
  "Girona FC",
  "Levante UD",
  "Real Madrid",
  "RCD Mallorca",
  "CA Osasuna",
  "Real Oviedo",
  "Rayo Vallecano",
  "Real Sociedad",
  "Sevilla FC",
  "Valencia CF",
  "Villarreal CF",
];
const transfers = new Set([
  7, 15, 22, 41, 46, 48, 54, 58, 76, 84, 94, 101, 102, 104, 117, 122, 123, 139,
  143, 152, 153, 160, 161, 165, 172, 174, 190, 195, 207, 233, 243, 252, 263,
  265, 267, 277, 285, 288, 293, 305, 314, 324, 332, 334, 341, 346, 350, 355,
]);
const neutral = new Set([468, 476, 477, 478, 520]);

export function importLiga(input: {
  version: string;
  rows: string[][];
}): Catalog {
  if (
    !input ||
    typeof input.version !== "string" ||
    !/^es-2025-26-v[1-9]\d*$/.test(input.version) ||
    !Array.isArray(input.rows)
  )
    throw Error("Invalid LaLiga catalog format or version");
  const ids = new Set<string>();
  const codes = new Set<string>();
  const cards = input.rows
    .map((row): Card => {
      if (
        !Array.isArray(row) ||
        row.length !== 4 ||
        row.some(
          (v) => typeof v !== "string" || v.trim() !== v || /\p{Cc}/u.test(v),
        )
      )
        throw Error("Expected four clean text fields");
      const [id, code, name, team] = row;
      if (
        !/^[a-z][a-z0-9]{2,20}$/.test(id) ||
        id in Object.prototype ||
        ids.has(id)
      )
        throw Error("Invalid or duplicate ID: " + id);
      if (!name || !/^[1-9]\d{0,2}( BIS)?$/.test(code) || codes.has(code))
        throw Error("Invalid or duplicate card: " + code);
      ids.add(id);
      codes.add(code);
      const [digits, variant = ""] = code.split(" ");
      const number = Number(digits);
      const crest = number <= 360 && (number - 1) % 18 === 0;
      const stadium = !!variant && crest;
      const series = variant
        ? stadium
          ? "Estadios"
          : "Actualización"
        : ranges.find(([end]) => number <= end)?.[1];
      if (!series || (variant && !stadium && !transfers.has(number)))
        throw Error("Unexpected code: " + code);
      const expectedTeam =
        number <= 360
          ? teams[Math.floor((number - 1) / 18)]
          : number <= 380
            ? teams[number - 361]
            : number >= 479 && number <= 498
              ? teams[number - 479]
              : neutral.has(number)
                ? ""
                : undefined;
      if (
        expectedTeam !== undefined
          ? team !== expectedTeam
          : !teams.includes(team)
      )
        throw Error("Unexpected team for " + code);
      const coach =
        (number >= 479 && number <= 498) || number === 518 || number === 519;
      const special =
        stadium || (number > 360 && (number < 479 || number > 498));
      const category = stadium
        ? "Estadio"
        : crest
          ? "Escudo"
          : coach
            ? "Entrenador"
            : special
              ? "Especial"
              : "Jugador";
      return {
        id,
        code,
        number,
        variant,
        name,
        team,
        category,
        special,
        series,
        order: number * 2 + Number(!!variant),
        release: stadium
          ? "Estadios"
          : variant || number > 478
            ? "Plus"
            : "Inicial",
      };
    })
    .sort((a, b) => a.order - b.order);
  // Only 522 numbered cards, 48 transfer variants and 20 stadium variants are valid.
  if (cards.length !== 590)
    throw Error("Incomplete checklist: " + cards.length);
  return {
    id: "laliga-es-2526",
    title: "Adrenalyn XL LaLiga",
    edition: "2025-26",
    version: input.version,
    cards,
    goal: cards.filter((c) => c.release !== "Estadios").map((c) => c.id),
  };
}
