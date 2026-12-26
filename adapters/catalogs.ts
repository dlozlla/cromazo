import type { Card, Catalog } from "../domain/catalog";

import data from "../data/laliga-2025-26.json";
import { importLiga } from "./laliga";

export const laLiga = importLiga(data);

function card(
  id: string,
  code: string,
  name: string,
  team: string,
  series: string,
  special = false,
): Card {
  const [digits, variant = ""] = code.split(" ");
  return {
    id,
    code,
    number: Number(digits),
    variant,
    order: 0,
    name,
    team,
    series,
    category: special ? "Especial" : "Jugador",
    special,
  };
}
function sample(
  id: string,
  title: string,
  edition: string,
  cards: Card[],
): Catalog {
  return {
    id,
    title,
    edition,
    version: "sample-1",
    sample: true,
    cards: cards.map((c, order) => ({ ...c, order })),
    goal: cards.map((c) => c.id),
  };
}
export const catalogs = [
  sample("liga", "Adrenalyn XL LaLiga", "2025-26", [
    card("par", "7", "Parada", "D. Alavés", "Inicial"),
    card("gar", "7 BIS", "Garcés", "D. Alavés", "Actualización"),
    card("vin", "473", "Vinicius", "Real Madrid", "Balón de Oro", true),
    card("mba", "474", "Mbappé", "Real Madrid", "Balón de Oro", true),
    card("inv", "477", "Card Invencible", "", "Especial", true),
    card("cam", "478", "Campeón Card", "", "Especial", true),
    {
      ...card("cou", "479", "Eduardo Coudet", "D. Alavés", "Actualización"),
      category: "Entrenador",
    },
  ]),
  sample("test", "Liga de prueba", "Ficticia", [
    card("north", "7", "Norte", "Equipo Sol", "Base"),
    card("south", "200", "Sur", "Equipo Luna", "Base"),
    card("east", "201", "Este", "Equipo Sol", "Base"),
    card("west", "473", "Oeste", "Equipo Luna", "Estrellas", true),
  ]),
  laLiga,
];
// IDs are storage keys and must never change. Names are only for display.
// The first IDs match the original names, so existing albums keep working.
export const profiles = [
  { id: "Azul", name: "Azul" },
  { id: "Verde", name: "Verde" },
];
export function profileName(id: string) {
  return profiles.find((p) => p.id === id)?.name ?? id;
}
