import type { Card, Catalog } from "../domain/catalog";
import mega from "../data/megacracks-2026-27.json";
import este from "../data/liga-este-2026-27.json";

import { teamCodes } from "../domain/teams";

function megaGroup(code: string, series: string) {
  if (code.endsWith("P")) return "Paralelas Power";
  if (code.includes("BIS")) return "Actualizaciones y BIS";
  if (series.includes("Autógrafo")) return "Autógrafos";
  if (series === "Índices") return series;
  return /^\d+$/.test(code) ? "Colección principal" : "Ediciones especiales";
}

// IDs come from the checklist, independently of display order or name fixes.
function season(id: string, title: string, rows: string[][]): Catalog {
  const cards = rows.map(([key, code, name, team, series], order): Card => {
    const digits = code.match(/^\d+/)?.[0];
    const regular = series === "Equipo";
    const category = !regular ? "Especial"
      : name.startsWith("Escudo ") ? "Escudo"
      : rows === este && digits === "2" ? "Entrenador" : "Jugador";
    return {
      id: id + "-" + key,
      code, name, team, series, order, category,
      number: digits ? Number(digits) : undefined,
      variant: code.split(" ")[1] ?? "",
      special: !regular,
      club: rows === este && regular ? teamCodes[team] : undefined,
      group: rows === mega ? megaGroup(code, series) : undefined,
      section: regular ? team : series,
    };
  });
  return {
    id, title, edition: "2026-27", version: id + "-v1",
    cards, goal: cards.map((card) => card.id),
  };
}

export const megaCracks = season("mgk-es-2627", "MegaCracks", mega);
export const ligaEste = season("este-es-2627", "Liga Este", este);
