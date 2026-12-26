import { readFile, writeFile } from "node:fs/promises";
import { importLiga } from "../adapters/laliga.ts";

const destination = new URL("../data/laliga-2025-26.json", import.meta.url);
const current = JSON.parse(await readFile(destination, "utf8"));
const previous = importLiga(current);
const [source, flag, ...rest] = process.argv.slice(2);
if (rest.length || (flag && flag !== "--write") || source?.startsWith("-"))
  throw Error("Usage: npm run catalog -- [reviewed.json [--write]]");
const candidate = source ? JSON.parse(await readFile(source, "utf8")) : current;
const catalog = importLiga(candidate);
const byCode = new Map(previous.cards.map((card) => [card.code, card]));
const corrections = [];
for (const card of catalog.cards) {
  const prior = byCode.get(card.code);
  if (prior?.id !== card.id)
    throw Error("Unreviewed identity change: " + card.code);
  if (prior.name !== card.name || prior.team !== card.team)
    corrections.push({
      code: card.code,
      from: prior.name + " / " + prior.team,
      to: card.name + " / " + card.team,
    });
}
if (corrections.length) console.table(corrections);
const releases = Object.groupBy(catalog.cards, (c) => c.release);
console.log(
  catalog.version,
  catalog.cards.length,
  "cards",
  Object.entries(releases)
    .map(([name, cards]) => name + " " + cards.length)
    .join(", "),
);
if (flag === "--write") {
  const version = (v) => Number(v.split("-v")[1]);
  if (version(candidate.version) <= version(current.version))
    throw Error("Increase the catalog version before importing.");
  const rows = candidate.rows
    .map((row) => "    " + JSON.stringify(row))
    .join(",\n");
  await writeFile(
    destination,
    '{\n  "version": ' +
      JSON.stringify(candidate.version) +
      ',\n  "rows": [\n' +
      rows +
      "\n  ]\n}\n",
  );
}
