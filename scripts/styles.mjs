import { compile } from "tailwindcss";
import { readFile, writeFile, readdir } from "node:fs/promises";
const styles = await readFile(
  new URL(import.meta.resolve("tailwindcss/index.css")),
  "utf8",
);
const { build } = await compile(styles);
const components = await Promise.all(
  (await readdir("components"))
    .filter((f) => f.endsWith(".tsx"))
    .map((f) => readFile("components/" + f, "utf8")),
);
const tokens = new Set(components.join(" ").match(/[a-z][a-z0-9-]+/g));
await writeFile("app/generated.css", build([...tokens]));
