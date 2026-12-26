import { globSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";
import { parseArgs } from "node:util";
import config from "../vercel.json" with { type: "json" };

const { values } = parseArgs({
  options: {
    hostname: { type: "string", short: "H", default: "127.0.0.1" },
    port: { type: "string", short: "p", default: process.env.PORT ?? "3000" },
  },
});
const types = new Map([
  [".html", "text/html; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".png", "image/png"],
]);
const headers = Object.fromEntries(
  config.headers[0].headers.map(({ key, value }) => [key, value]),
);
const root = config.outputDirectory;
const files = new Map();
for (const file of globSync("**/*", { cwd: root, withFileTypes: true })) {
  if (!file.isFile()) continue;
  const path = join(file.parentPath, file.name);
  const url = path.slice(root.length).split(sep).join("/");
  files.set(url, path);
}
if (!files.has("/index.html"))
  throw Error("Ejecuta npm run build antes de iniciar Cromazo.");

const server = createServer(async (request, response) => {
  const url = request.url.split("?")[0];
  const path = files.get(url === "/" ? "/index.html" : url);
  if (!path || !["GET", "HEAD"].includes(request.method)) {
    response.writeHead(404, headers).end();
    return;
  }
  try {
    const data = await readFile(path);
    response.writeHead(200, {
      ...headers,
      "Content-Type": types.get(extname(path)) ?? "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    response.end(data);
  } catch {
    response.writeHead(503, headers).end();
  }
});
server.listen(Number(values.port), values.hostname, () => {
  console.log(`Cromazo en http://${values.hostname}:${server.address().port}/`);
});
