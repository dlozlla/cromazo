import { build } from "esbuild";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
const logo = await readFile("assets/brand/cromazo-dark.png", "base64");
const css = await Promise.all(
  ["generated", "styles"].map((file) =>
    readFile("app/" + file + ".css", "utf8"),
  ),
);
const bundle = await build({
  stdin: {
    contents: `import {createRoot} from "react-dom/client";
import {Cromazo} from "./components/Cromazo";
createRoot(document.getElementById("root")).render(<Cromazo logo="data:image/png;base64,${logo}"/>);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  jsx: "automatic",
  minify: true,
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
await mkdir("preview", { recursive: true });
const temporary = "preview/Cromazo-" + process.pid + ".tmp";
await writeFile(
  temporary,
  `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content"><title>Cromazo</title><style>${css.join("\n")}</style><body><div id="root"></div><script>${bundle.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`,
);
await rename(temporary, "preview/Cromazo.html");
