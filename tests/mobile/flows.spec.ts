import { test, expect, type Page } from "playwright/test";

const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click();
const card = (p: Page, code: string) =>
  p.locator("article").filter({ hasText: code });
async function checkOwnedTeam(page: Page) {
  await expect(page.locator(".album-tabs button")).toHaveText([
    "Todos",
    "Me faltan",
    "Tengo",
    "Repes",
  ]);
  await click(page, "Tengo");
  await expect(page.locator(".number")).toHaveText(["7", "479"]);
  await expect(page.locator("article .status")).toHaveText([
    "Tengo una",
    "1 repe",
  ]);
}
async function check(p: Page, name: string) {
  await expect(
    p.getByRole("button", { name: "Cambiar", exact: true }),
  ).toBeInViewport();
  const geometry = await p.evaluate(() => ({
    overflow:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
    clipped: Array.from(document.querySelectorAll("button,article,nav"))
      .filter((b) => {
        const r = b.getBoundingClientRect();
        return (
          r.left < -1 || r.right > document.documentElement.clientWidth + 1
        );
      })
      .map((b) => b.textContent),
    navVisible:
      document.querySelector("nav")!.getBoundingClientRect().bottom <=
      document.documentElement.clientHeight + 1,
    small: Array.from(document.querySelectorAll("button"))
      .filter(
        (b) =>
          b.getClientRects().length > 0 &&
          (b.offsetWidth < 44 || b.offsetHeight < 44),
      )
      .map((b) => b.textContent),
  }));
  await p.screenshot({ path: "test-results/" + name + ".png" });
  expect(geometry).toEqual({
    overflow: false,
    small: [],
    clipped: [],
    navVisible: true,
  });
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".meter-label")).toBeVisible();
  await page.getByLabel("Mis colecciones").selectOption("liga");
  await expect(page.locator(".meter-label")).toContainText("4 de 7");
  await expect(
    page.getByRole("button", { name: "Añadir 7", exact: true }),
  ).toBeVisible();
});
for (const width of [375, 390]) {
  test("browses and edits variants at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await check(page, "album-" + width);
    await page.getByLabel("Buscar cromo").fill("7");
    await expect(page.locator("article")).toHaveCount(2);
    await click(page, "Añadir 7 BIS");
    await expect(card(page, "Garcés")).toContainText("Tengo una");
    await expect(card(page, "Parada")).toContainText("Tengo una");
    await click(page, "Deshacer");
    await expect(card(page, "Garcés")).toContainText("Me falta");
    await click(page, "Cambiar");
    await page.getByLabel("Buscar cromo").fill("7");
    await check(page, "trade-" + width);
    await click(page, "BIS");
    await expect(page.locator("article")).toHaveCount(1);
    await expect(card(page, "Garcés")).toContainText("Me falta");
    await page.setViewportSize({ width, height: 420 });
    await check(page, "short-" + width);
  });
}
test("previews and undoes a complete pack after reload", async ({ page }) => {
  await click(page, "Abrir sobre");
  await page.locator("textarea").fill("474 473,\n474");
  await expect(page.locator(".pack-entry span")).toHaveText([
    "Nuevo",
    "Repe",
    "Repe",
  ]);
  await check(page, "pack");
  await page.getByRole("button", { name: "Guardar sobre" }).dblclick();
  await expect(
    page.getByText("Sobre guardado", { exact: false }),
  ).toBeVisible();
  await page.reload();
  for (const name of ["Vinicius", "Mbappé"])
    await expect(card(page, name)).toContainText("1 repe");
  await click(page, "Abrir sobre");
  await click(page, "Deshacer último sobre");
  await click(page, "Mi colección");
  await expect(card(page, "Vinicius")).toContainText("Tengo una");
  await expect(card(page, "Mbappé")).toContainText("Me falta");
});
test("rejects unknown entries, resolves BIS and cancels", async ({ page }) => {
  await click(page, "Abrir sobre");
  await page.locator("textarea").fill("7, 999, 7bis");
  await expect(
    page.getByRole("button", { name: "Guardar sobre" }),
  ).toBeDisabled();
  await expect(page.getByText(/999 · No está en esta colección/)).toBeVisible();
  await page.locator("textarea").fill("7, 7 BIS");
  await page.getByLabel("Variante 1").selectOption("gar");
  await expect(page.locator(".pack-entry span")).toHaveText(["Nuevo", "Repe"]);
  await click(page, "Cancelar");
  await click(page, "Mi colección");
  await expect(card(page, "Garcés")).toContainText("Me falta");
});
test("reviews, cancels and then saves a trade keeping the query", async ({
  page,
}) => {
  await click(page, "Añadir 473");
  await expect(card(page, "Vinicius")).toContainText("1 repe");
  await click(page, "Cambiar");
  const search = page.getByLabel("Buscar cromo");
  for (const cancel of [true, false]) {
    await search.fill("473");
    await click(page, "Doy 473");
    await expect(
      page.getByRole("button", { name: "Doy 473", exact: true }),
    ).toBeDisabled();
    await search.fill("477");
    await click(page, "Recibo 477");
    await page.getByRole("button", { name: /^Revisar/ }).click();
    await click(page, cancel ? "Cancelar" : "Confirmar cambio");
    await expect(search).toHaveValue("477");
    await expect(card(page, "Invencible")).toContainText(
      cancel ? "Me falta" : "Tengo una",
    );
  }
  await search.fill("473");
  await expect(card(page, "Vinicius")).toContainText("Tengo una");
  await expect(page.getByRole("button", { name: "Doy 473" })).toBeDisabled();
});
test("isolates collections and profiles, filters ranges and searches by name", async ({
  page,
}) => {
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(card(page, "Parada")).toContainText("Me falta");
  await expect(
    page.getByRole("button", { name: /Alta rápida|Terminar alta/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Quitar 7", exact: true }),
  ).toBeDisabled();
  await click(page, "Añadir 7");
  await expect(card(page, "Parada")).toContainText("Tengo una");
  await click(page, "Quitar 7");
  await expect(card(page, "Parada")).toContainText("Me falta");
  await click(page, "Deshacer");
  await expect(card(page, "Parada")).toContainText("Tengo una");
  await page.getByLabel("Mis colecciones").selectOption("test");
  await expect(card(page, "Norte")).toContainText("Me falta");
  await click(page, "Cambiar");
  await click(page, "Rango");
  await page.getByLabel("Hasta").fill("200");
  await click(page, "Orden ascendente");
  await check(page, "ranges");
  await expect(page.locator(".number")).toHaveText(["200", "7"]);
  await page.getByLabel("Mis colecciones").selectOption("liga");
  await click(page, "Mi colección");
  await expect(card(page, "Parada")).toContainText("Tengo una");
  await page.getByLabel("Buscar cromo").fill("mbappe");
  await expect(page.locator("article")).toHaveCount(1);
  await click(page, "Equipos");
  await page.getByRole("button", { name: /^Real Madrid/ }).click();
  await expect(card(page, "Mbappé")).toBeVisible();
});

test("keeps a multi-card selection across searches and saves a whole exchange", async ({
  page,
}) => {
  await click(page, "Añadir 473");
  await expect(card(page, "Vinicius")).toContainText("1 repe");
  await click(page, "Cambiar");
  for (const name of ["Doy 473", "Doy 479", "Recibo 477", "Recibo 474"]) {
    await page.getByLabel("Buscar cromo").fill(name.split(" ")[1]);
    await click(page, name);
  }
  await check(page, "selection");
  await page.getByRole("button", { name: /^Revisar/ }).click();
  await check(page, "review");
  await click(page, "Confirmar cambio");
  await expect(card(page, "Mbappé")).toContainText("Tengo una");
  await page.reload();
  for (const name of ["Vinicius", "Coudet", "Invencible", "Mbappé"])
    await expect(card(page, name)).toContainText("Tengo una");
});

test("opens the portable preview without a server connection", async ({
  page,
}) => {
  const { pathToFileURL } = await import("node:url");
  const { resolve } = await import("node:path");
  const { existsSync } = await import("node:fs");
  const file = resolve("preview/Cromazo.html");
  test.skip(
    !existsSync(file),
    "Run npm run preview:file to generate the optional preview",
  );
  // Exercise the same inventory write path as a phone on a local HTTP origin.
  await page.addInitScript(() => {
    Object.defineProperty(window.crypto, "randomUUID", { value: undefined });
  });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(file).href);
  await expect(page.locator(".meter-label")).toBeVisible();
  await page.getByLabel("Mis colecciones").selectOption("liga");
  await expect(page.locator(".meter-label")).toContainText("4 de 7");
  await expect(card(page, "Garcés")).toContainText("Me falta");
  await click(page, "Añadir 7 BIS");
  await expect(card(page, "Garcés")).toContainText("Tengo una");
  await page.reload();
  await expect(card(page, "Garcés")).toContainText("Tengo una");
});

test("uses the team shortcut and every count filter without opening advanced filters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await click(page, "Equipos");
  await page.getByLabel("Buscar equipo").fill("alaves");
  await check(page, "team-picker");
  await page.getByRole("button", { name: /^D. Alavés/ }).click();
  await expect(page.locator("article")).toHaveCount(3);
  await checkOwnedTeam(page);
  await check(page, "team-owned");
  await click(page, "Me faltan");
  await expect(card(page, "Garcés")).toBeVisible();
  await check(page, "team-missing");
  await click(page, "Repes");
  await expect(page.locator(".number")).toHaveText(["479"]);
  await click(page, "Quitar equipo");
  await click(page, "Todos");
  await expect(page.locator("article")).toHaveCount(7);
});
test("edits an incomplete basket, returns to search and confirms the final selection only", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await click(page, "Cambiar");
  const search = page.getByLabel("Buscar cromo");
  const review = page.getByRole("button", { name: /^Revisar/ });
  const confirm = page.getByRole("button", { name: "Confirmar cambio" });
  await search.fill("479");
  await click(page, "Doy 479");
  await review.click();
  await expect(confirm).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Sumar Doy 479" }),
  ).toBeDisabled();
  await click(page, "Seguir cambiando");
  await expect(search).toHaveValue("479");
  await search.fill("474");
  await click(page, "Recibo 474");
  await review.click();
  await click(page, "Sumar Recibo 474");
  await expect(page.getByRole("heading", { name: "Recibo (2)" })).toBeVisible();
  await expect(card(page, "Coudet")).toContainText("Te quedará 1");
  await expect(card(page, "Mbappé")).toContainText("Te quedarán 2");
  await check(page, "basket");
  await click(page, "Restar Recibo 474");
  await click(page, "Restar Recibo 474");
  await expect(confirm).toHaveCount(0);
  await click(page, "Seguir cambiando");
  await expect(search).toHaveValue("474");
  await expect(card(page, "Mbappé")).toContainText("Me falta");
  await search.fill("477");
  await click(page, "Recibo 477");
  await click(page, "Mi colección");
  await expect(card(page, "Invencible")).toContainText("Me falta");
  await expect(card(page, "Coudet")).toContainText("1 repe");
  await click(page, "Cambiar");
  await review.click();
  await confirm.click();
  await expect(card(page, "Invencible")).toContainText("Tengo una");
  await expect(card(page, "Coudet")).toContainText("Tengo una");
  await expect(card(page, "Mbappé")).toContainText("Me falta");
  await expect(review).toHaveCount(0);
});
test("isolates the trade draft when changing profiles", async ({ page }) => {
  await click(page, "Cambiar");
  await click(page, "Doy 479");
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(page.getByRole("button", { name: /^Revisar/ })).toHaveCount(0);
  await expect(card(page, "Coudet")).toContainText("Me falta");
});

test("marks an album by team, enters extras, revisits, saves and undoes a batch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(card(page, "Parada")).toContainText("Me falta");
  await click(page, "Añadir mi colección");
  await expect(
    page.getByRole("button", { name: "Mis repes", exact: true }),
  ).toBeDisabled();
  await click(page, "7 · Parada");
  await click(page, "7 BIS · Garcés");
  await click(page, "473 · Vinicius");
  await click(page, "473 · Vinicius");
  await check(page, "setup-album");
  await click(page, "Mis repes");
  const extra = page.getByLabel("Repes del 7", { exact: true });
  await extra.fill("4");
  await extra.press("Enter");
  await expect(page.getByLabel("Repes del 7 BIS")).toBeFocused();
  await expect(page.locator(".setup-totals b")).toHaveText(["2", "4", "6"]);
  await check(page, "setup-extras");
  await click(page, "Revisar colección");
  await expect(page.getByText("¿Cuántos cromos tienes en total?", { exact: false })).toBeVisible();
  await expect(page.locator(".setup-review b")).toHaveText(["0 → 5", "0 → 1"]);
  await click(page, "Mis repes");
  await expect(extra).toHaveValue("4");
  await click(page, "Mi álbum");
  await expect(
    page.getByRole("button", { name: "7 · Parada" }),
  ).toHaveAttribute("aria-pressed", "true");
  await click(page, "Mis repes");
  await click(page, "Cambiar");
  await expect(card(page, "Parada")).toContainText("Me falta");
  await click(page, "Mi colección");
  await expect(extra).toHaveValue("4");
  await click(page, "Revisar colección");
  await check(page, "setup-review");
  await click(page, "Guardar colección");
  await expect(card(page, "Parada")).toContainText("4 repes");
  await page.reload();
  const profile = page.getByLabel("Perfil", { exact: true });
  await expect(profile).toHaveValue("Verde");
  await profile.selectOption("Azul");
  await expect(card(page, "Parada")).toContainText("Tengo una");
  await profile.selectOption("Verde");
  await expect(card(page, "Parada")).toContainText("4 repes");
  await expect(card(page, "Garcés")).toContainText("Tengo una");
  await click(page, "Añadir 474");
  await click(page, "Más opciones");
  const trigger = page.getByRole("button", {
    name: "Deshacer alta de colección",
  });
  const confirmation = page.getByRole("dialog", {
    name: "¿Deshacer el alta de colección?",
  });
  const cancel = confirmation.getByRole("button", { name: "Cancelar" });
  await trigger.click();
  await expect(cancel).toBeFocused();
  await expect(card(page, "Parada")).toContainText("4 repes");
  await page.keyboard.press("Escape");
  await expect(confirmation).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await cancel.click();
  await expect(confirmation).toBeHidden();
  await expect(card(page, "Garcés")).toContainText("Tengo una");
  await trigger.click();
  await confirmation.getByRole("button", { name: "Sí, deshacer" }).click();
  await expect(confirmation).toBeHidden();
  await expect(card(page, "Parada")).toContainText("Me falta");
  await expect(card(page, "Garcés")).toContainText("Me falta");
  await expect(card(page, "Mbappé")).toContainText("Tengo una");
});

test("prefills existing extras, validates corrections and cancels without writing", async ({
  page,
}) => {
  await click(page, "Más opciones");
  await click(page, "Añadir mi colección");
  await expect(page.getByRole("button", { name: "7 · Parada" })).toBeDisabled();
  await click(page, "Mis repes");
  const extra = page.getByLabel("Repes del 479");
  await expect(extra).toHaveValue("1");
  await extra.fill("-1");
  await expect(
    page.getByRole("button", { name: "Revisar colección" }),
  ).toBeDisabled();
  await extra.fill("4");
  await click(page, "Revisar colección");
  await expect(page.locator(".setup-review b")).toHaveText(["2 → 5"]);
  await click(page, "Cancelar");
  await expect(card(page, "Coudet")).toContainText("1 repe");
});

test("requires a fresh review after a pack and isolates the draft by collection", async ({
  page,
}) => {
  await click(page, "Más opciones");
  await click(page, "Añadir mi colección");
  await click(page, "7 BIS · Garcés");
  await click(page, "Mis repes");
  await click(page, "Revisar colección");
  await click(page, "Abrir sobre");
  await page.getByLabel("Número del sobre").fill("474");
  await click(page, "Guardar sobre");
  await click(page, "Mi colección");
  await expect(
    page.getByRole("button", { name: "Guardar colección" }),
  ).toBeDisabled();
  await click(page, "Mis repes");
  await click(page, "Revisar colección");
  await expect(
    page.getByRole("button", { name: "Guardar colección" }),
  ).toBeEnabled();
  await page.getByLabel("Mis colecciones").selectOption("test");
  await expect(card(page, "Norte")).toContainText("Me falta");
  await page.getByLabel("Mis colecciones").selectOption("liga");
  await expect(card(page, "Garcés")).toContainText("Me falta");
  await expect(card(page, "Mbappé")).toContainText("Tengo una");
});

test("pins several teams while keeping every match and browses their cards", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await click(page, "Partidos");
  await expect(
    page.getByText("Partidos ficticios para probar la app."),
  ).toBeVisible();
  await expect(page.locator(".fixture")).toHaveCount(3);
  await click(page, "Añadir a favoritos a D. Alavés");
  await click(page, "Añadir a favoritos a Real Madrid");
  await expect(page.locator(".shortcuts button")).toHaveText([
    "D. Alavés",
    "Real Madrid",
  ]);
  await expect(page.locator(".club.favorite")).toHaveCount(2);
  await expect(page.locator(".fixture")).toHaveCount(3);
  await check(page, "weekly");
  await click(page, "D. Alavés");
  await expect(page.locator("article")).toHaveCount(3);
  await click(page, "Me faltan");
  await expect(page.locator(".number")).toHaveText(["7 BIS"]);
  await checkOwnedTeam(page);
  await check(page, "weekly-owned");
  await click(page, "Repes");
  await expect(page.locator(".number")).toHaveText(["479"]);
  await check(page, "weekly-team");
  await click(page, "Volver a partidos");
  await click(page, "Ver cromos de Real Madrid");
  await expect(page.locator(".number")).toHaveText(["473", "474"]);
  await click(page, "Volver a partidos");
  await click(page, "Ver cromos de Valencia CF");
  await expect(
    page.getByText("Todavía no hay cromos de este equipo en la muestra."),
  ).toBeVisible();
  await page.reload();
  await click(page, "Partidos");
  await expect(page.locator(".shortcuts button")).toHaveCount(2);
  await click(page, "Quitar de favoritos a Real Madrid");
  await expect(page.locator(".shortcuts button")).toHaveText(["D. Alavés"]);
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(
    page.getByRole("button", { name: "Añadir a favoritos a D. Alavés" }),
  ).toBeEnabled();
  await expect(page.locator(".shortcuts button")).toHaveCount(0);
});

test("rolls the whole schedule forward on Monday without a reload", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 11, 27, 23, 59, 40) });
  await click(page, "Partidos");
  await expect(page.locator(".fixture time").first()).toContainText(
    "viernes 25",
  );
  await page.clock.fastForward(30000);
  await expect(page.locator(".fixture time").first()).toContainText(
    "viernes 1",
  );
});

test("uses a multi-pack grid with editable quantities, distinct variants and one undo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await click(page, "Abrir sobre");
  await click(page, "Cuadrícula");
  const totals = page.locator(".pack-summary b");
  const add = (code: string) => click(page, "Añadir al lote " + code);
  await add("7");
  await add("7 BIS");
  await add("7 BIS");
  await add("474");
  await add("473");
  await click(page, "Quitar último");
  await expect(totals).toHaveText(["4", "2", "2"]);
  await check(page, "pack-grid");
  await click(page, "Revisar sobres");
  await expect(card(page, "Garcés")).toContainText("Nuevo + 1 repe");
  await click(page, "Restar del lote 474");
  await click(page, "Sumar al lote 7");
  await expect(totals).toHaveText(["4", "1", "3"]);
  await check(page, "pack-review");
  await click(page, "Seguir añadiendo");
  await click(page, "Mi colección");
  await expect(card(page, "Garcés")).toContainText("Me falta");
  await click(page, "Abrir sobre");
  await expect(totals).toHaveText(["4", "1", "3"]);
  await add("474");
  await click(page, "Revisar sobres");
  await click(page, "Guardar sobres");
  await expect(totals).toHaveText(["0", "0", "0"]);
  await page.reload();
  await expect(card(page, "Parada")).toContainText("2 repes");
  await expect(card(page, "Garcés")).toContainText("1 repe");
  await expect(card(page, "Mbappé")).toContainText("Tengo una");
  await click(page, "Abrir sobre");
  await click(page, "Deshacer último sobre");
  await click(page, "Mi colección");
  await expect(card(page, "Parada")).toContainText("Tengo una");
  await expect(card(page, "Garcés")).toContainText("Me falta");
  await expect(card(page, "Mbappé")).toContainText("Me falta");
});

test("keeps a shared pack between number and grid entry, then cancels safely", async ({
  page,
}) => {
  await click(page, "Abrir sobre");
  await page.getByLabel("Número del sobre").fill("474");
  await click(page, "Cuadrícula");
  await click(page, "Añadir al lote 7");
  await click(page, "Por número");
  await expect(page.locator("textarea")).toHaveValue("474, 7");
  await expect(page.getByLabel("Variante 2")).toHaveValue("par");
  await page.locator("textarea").fill("474, 7, 999");
  await click(page, "Cuadrícula");
  await expect(
    page.getByRole("button", { name: "Revisar sobres" }),
  ).toBeDisabled();
  await click(page, "Quitar último");
  await click(page, "Revisar sobres");
  await click(page, "Cancelar");
  await click(page, "Mi colección");
  await expect(card(page, "Mbappé")).toContainText("Me falta");
  await click(page, "Abrir sobre");
  await click(page, "Añadir al lote 474");
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(page.locator("textarea")).toHaveValue("");
});

test("groups pack numbers by team and keeps one batch across team filters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await click(page, "Abrir sobre");
  await click(page, "Cuadrícula");
  const team = page.getByLabel("Equipo de los sobres");
  const headers = page.locator(".pack-teams h2");
  await expect(headers).toHaveText(["D. Alavés", "Real Madrid", "Sin equipo"]);
  await expect(
    page
      .getByRole("region", { name: "D. Alavés" })
      .locator(".pack-grid strong"),
  ).toHaveText(["7", "7 BIS", "479"]);
  await expect(
    page
      .getByRole("region", { name: "Sin equipo" })
      .locator(".pack-grid strong"),
  ).toHaveText(["477", "478"]);
  await click(page, "Añadir al lote 7 BIS");
  await click(page, "Añadir al lote 7 BIS");
  await expect(page.locator(".team-count")).toHaveText([
    "En el lote · 2",
    "En el lote · 0",
    "En el lote · 0",
  ]);
  await check(page, "pack-teams");
  await team.selectOption({ label: "Real Madrid" });
  await expect(headers).toHaveText(["Real Madrid"]);
  await click(page, "Añadir al lote 474");
  await expect(page.locator(".team-count")).toHaveText(["En el lote · 1"]);
  await expect(page.locator(".pack-summary b")).toHaveText(["3", "2", "1"]);
  await check(page, "pack-one-team");
  await click(page, "Revisar sobres");
  await expect(card(page, "Garcés")).toContainText("Nuevo + 1 repe");
  await expect(card(page, "Mbappé")).toContainText("Nuevo");
  await click(page, "Seguir añadiendo");
  await expect(team).toHaveValue("Real Madrid");
  await team.selectOption({ label: "Sin equipo" });
  await click(page, "Añadir al lote 478");
  await team.selectOption({ label: "Todos los equipos" });
  await expect(page.locator(".team-count")).toHaveText([
    "En el lote · 2",
    "En el lote · 1",
    "En el lote · 1",
  ]);
  await click(page, "Quitar último");
  await expect(page.locator(".pack-summary b")).toHaveText(["3", "2", "1"]);
  await click(page, "Cancelar");
  await expect(page.locator(".pack-summary b")).toHaveText(["0", "0", "0"]);
});

test("restores drafts only in their own album and rechecks available copies", async ({
  page,
}) => {
  const profile = page.getByLabel("Perfil", { exact: true });
  const collection = page.getByLabel("Mis colecciones");
  const review = page.getByRole("button", { name: /^Revisar ·/ });
  await click(page, "Abrir sobre");
  await click(page, "Cuadrícula");
  await click(page, "Añadir al lote 7");
  await click(page, "Por número");
  await page.getByLabel("Número del sobre").fill("474");
  await click(page, "Cambiar");
  await click(page, "Doy 479");
  await click(page, "Recibo 477");
  await click(page, "Modo patio");
  await page.getByLabel("Número que dice tu amigo").fill("474");
  await click(page, "Siguiente");
  await expect(page.getByText("Me sirven (1)")).toBeVisible();

  await page.reload();
  await expect(page.locator(".meter-label")).toContainText("4 de 7");
  await click(page, "Cambiar");
  await expect(review).toHaveText("Revisar · Doy 1 · Recibo 1");
  await click(page, "Modo patio · 1 me sirve");
  await expect(page.getByText("Me sirven (1)")).toBeVisible();
  await check(page, "restored-patio");
  await click(page, "Abrir sobre");
  await expect(page.getByLabel("Variante 1")).toHaveValue("par");
  await expect(page.getByLabel("Número del sobre")).toHaveValue("474");
  await collection.selectOption("test");
  await expect(page.locator("textarea")).toHaveValue("");
  await collection.selectOption("liga");
  await expect(page.locator("textarea")).toHaveValue("7");
  await profile.selectOption("Verde");
  await expect(page.locator("textarea")).toHaveValue("");
  await profile.selectOption("Azul");
  await expect(page.getByLabel("Número del sobre")).toHaveValue("474");

  await click(page, "Mi colección");
  await click(page, "Quitar 479");
  await expect(card(page, "Coudet")).toContainText("Tengo una");
  await click(page, "Añadir 474");
  await expect(page.locator(".meter-label")).toContainText("5 de 7");
  await page.reload();
  await click(page, "Cambiar");
  await expect(review).toHaveText("Revisar · Doy 0 · Recibo 1");
  await click(page, "Cancelar");
  await click(page, "Modo patio");
  await expect(page.getByText("Me sirven (0)")).toBeVisible();
  await page.reload();
  await click(page, "Cambiar");
  await expect(card(page, "Coudet")).toBeVisible();
  await expect(review).toHaveCount(0);
});
