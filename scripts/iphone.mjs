import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { createRequire } from "node:module";
import { isIPv4 } from "node:net";

export function privateAddress(interfaces) {
  const available = Object.entries(interfaces).flatMap(([name, addresses]) =>
    (addresses ?? [])
      .filter(
        ({ address, internal }) =>
          !internal &&
          isIPv4(address) &&
          /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address),
      )
      .map(({ address }) => ({ name, address })),
  );
  return (
    available.find(({ name }) => name === "en0") ??
    available.find(({ name }) => /^(en|eth|wl)/.test(name))
  )?.address;
}

function phonePage(source) {
  return source.replace(
    "<title>",
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="Cromazo"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#071546"><title>',
  );
}

export async function phoneServer(
  host,
  readPreview = () => readFile("preview/Cromazo.html", "utf8"),
) {
  const icon = await readFile("assets/brand/apple-touch-icon.png");
  const favicon = await readFile("app/icon.png");
  const routes = new Map([
    ["/", readPreview],
    ["/apple-touch-icon.png", icon],
    ["/apple-touch-icon-precomposed.png", icon],
    ["/favicon.ico", favicon],
  ]);
  return createServer(async (request, response) => {
    let data = routes.get(request.url);
    if (
      request.headers.host !== host ||
      !data ||
      !["GET", "HEAD"].includes(request.method)
    ) {
      response.writeHead(404).end();
      return;
    }
    if (data === readPreview) {
      try {
        data = phonePage(await readPreview());
      } catch {
        response
          .writeHead(503, { "Cache-Control": "no-store" })
          .end("Vuelve a cargar Cromazo en unos segundos.");
        return;
      }
    }
    response.writeHead(200, {
      "Content-Type":
        typeof data === "string" ? "text/html; charset=utf-8" : "image/png",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src https://www.thesportsdb.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    });
    response.end(data);
  });
}

// Use npm's optional bundled QR helper locally. Always offer a plain URL.
export function qrSvg(url, npmPath) {
  const loadModule = createRequire(npmPath);
  const QRCode = loadModule("qrcode-terminal/vendor/QRCode");
  const level = loadModule("qrcode-terminal/vendor/QRCode/QRErrorCorrectLevel");
  const code = new QRCode(-1, level.M);
  code.addData(url);
  code.make();
  const size = code.getModuleCount() + 8;
  const pixels = code.modules
    .flatMap((row, y) =>
      row.map((dark, x) => (dark ? `M${x + 4} ${y + 4}h1v1h-1z` : "")),
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="444" height="444" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${pixels}"/></svg>`;
}

if (import.meta.main) {
  const address = privateAddress(networkInterfaces());
  if (!address)
    throw Error("Conecta el Mac a una wifi privada y vuelve a intentarlo.");
  const port = 4173;
  const host = address + ":" + port;
  const url = "http://" + host + "/";
  const server = await phoneServer(host);
  server.on("error", (err) => {
    console.error("No se pudo iniciar Cromazo.", err.message);
    process.exitCode = 1;
  });
  server.listen(port, address, async () => {
    console.log("Abre en Safari desde la misma wifi", url);
    console.log("Deja esta ventana abierta. Para terminar, pulsa Control + C.");
    try {
      await writeFile(
        "preview/iPhone.svg",
        qrSvg(url, process.env.npm_execpath),
      );
      console.log("Código QR disponible en preview/iPhone.svg");
    } catch {
      console.log("Usa la dirección de arriba en Safari.");
    }
  });
}
