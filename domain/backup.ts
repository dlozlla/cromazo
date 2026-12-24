import { stats, type Catalog, type Counts } from "./catalog";
import type { Album } from "./inventory";

const FORMAT = 1;
export const maxBackupLength = 200_000;

// Holds card counts only. Profile names and undo history stay on the device.
export function createBackup(catalog: Catalog, album: Album) {
  const quantities = Object.fromEntries(
    Object.entries(album.quantities).filter(([, q]) => q > 0),
  );
  return JSON.stringify({
    app: "cromazo",
    format: FORMAT,
    collection: catalog.id,
    version: catalog.version,
    quantities,
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readBackup(text: string, catalog: Catalog): Counts {
  if (text.length > maxBackupLength)
    throw Error("Esta copia es demasiado grande.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw Error("Esto no parece una copia de Cromazo. ¿Está completa?");
  }
  if (!isRecord(data) || data.app !== "cromazo" || !isRecord(data.quantities))
    throw Error("Esto no parece una copia de Cromazo.");
  if (data.format !== FORMAT)
    throw Error("Esta copia es de otra versión de Cromazo.");
  if (data.collection !== catalog.id)
    throw Error(
      "Esta copia es de otra colección. Cámbiala arriba, en Mis colecciones.",
    );
  const known = new Set(catalog.cards.map((c) => c.id));
  const entries = Object.entries(data.quantities);
  if (!entries.length) throw Error("Esta copia no tiene cromos.");
  const quantities: Counts = {};
  for (const [id, q] of entries) {
    if (!known.has(id))
      throw Error("La copia tiene cromos que esta versión no conoce.");
    if (typeof q !== "number" || !Number.isSafeInteger(q) || q < 1)
      throw Error("La copia tiene cantidades no válidas.");
    quantities[id] = q;
  }
  if (!Number.isSafeInteger(stats([], quantities).total))
    throw Error("La copia tiene cantidades no válidas.");
  return quantities;
}
