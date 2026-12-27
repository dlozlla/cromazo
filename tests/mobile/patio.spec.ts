import { expect, test, type Page } from "playwright/test";

const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    const calls: unknown[] = [];
    Object.assign(window, { vibrations: calls });
    navigator.vibrate = (pattern) => !!calls.push(pattern);
  });
  await page.goto("/");
  await click(page, "Añadir 2");
  await expect(page.locator(".meter-label")).toContainText("1 de 570");
  await click(page, "Añadir 2");
  await expect(page.locator(".numbers")).toContainText("1 Repe");
  await click(page, "Cambiar");
});

test("answers each number, then moves the missing cards to a gift", async ({
  page,
}) => {
  await click(page, "Modo patio");
  const input = page.getByLabel("Número que dice tu amigo");
  const verdict = page.locator(".verdict");
  const main = page.locator("main");
  const say = async (number: string) => {
    await input.fill(number);
    await click(page, "Siguiente");
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
  };
  const green = "rgb(95, 224, 143)";
  await say("3");
  await expect(verdict).toContainText("¡Te falta!");
  await expect(main).toHaveCSS("background-color", green);
  expect(
    await page.evaluate(
      () => (window as unknown as { vibrations: unknown[] }).vibrations,
    ),
  ).toEqual([200]);
  const layout = await page.evaluate(() => ({
    overflow:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
    small: Array.from(document.querySelectorAll("main button"))
      .filter((b) => b.getBoundingClientRect().height < 44)
      .map((b) => b.textContent),
  }));
  expect(layout).toEqual({ overflow: false, small: [] });
  await page.waitForTimeout(1700);
  await page.screenshot({ path: "test-results/patio-missing.png" });
  await say("2");
  await expect(verdict).toContainText("Tienes 1 repe");
  await expect(main).not.toHaveCSS("background-color", green);
  await say("999");
  await expect(verdict).toContainText("No existe en esta colección");
  await say("122");
  await expect(verdict).toContainText("¿Cuál de los dos?");
  await page.screenshot({ path: "test-results/patio-variant.png" });
  await page.locator(".variants button").filter({ hasText: "122 BIS" }).click();
  await expect(page.getByText("Me sirven (2)")).toBeVisible();
  await say("4");

  await click(page, "Mi colección");
  await click(page, "Cambiar");
  await expect(page.getByText("Me sirven (3)")).toBeVisible();
  await click(page, "Quitar 4 de la lista");
  await click(page, "Elegir qué doy");
  await click(page, "Revisar · Doy 0 · Recibo 2");
  await expect(page.getByRole("heading", { name: "Recibo (2)" })).toBeVisible();
  await click(page, "Es un regalo");
  const dialog = page.getByRole("dialog", { name: "¿Te lo regalan?" });
  await expect(dialog).toContainText("Recibes 2 cromos");
  await page.screenshot({ path: "test-results/gift.png" });
  await click(page, "Todavía no");
  await expect(dialog).toBeHidden();
  await click(page, "Es un regalo");
  await click(page, "Sí, es un regalo");
  await expect(page.getByText("Deshacer cambio")).toBeVisible();
  await click(page, "Mi colección");
  await expect(page.locator(".meter-label")).toContainText("3 de 570");
});

test("gives a spare card away and can undo it", async ({ page }) => {
  await click(page, "Doy 2");
  await page.getByRole("button", { name: /^Revisar/ }).click();
  await click(page, "Es un regalo");
  await expect(
    page.getByRole("dialog", { name: "¿Seguro que lo regalas?" }),
  ).toContainText("Das 1 cromo y no recibes nada.");
  await click(page, "Sí, es un regalo");
  const card = page.getByRole("article", { name: "2 Sivera", exact: true });
  await expect(card).toContainText("Tengo una");
  await expect(
    page.getByRole("button", { name: "Doy 2", exact: true }),
  ).toBeDisabled();
  await click(page, "Deshacer cambio");
  await expect(card).toContainText("1 repe");
});

test("guides the collector to their spares before reviewing both sides", async ({ page }) => {
  await page.getByLabel("Buscar cromo").fill("3");
  await click(page, "Rango");
  await page.getByLabel("Desde").fill("3");
  await click(page, "Modo patio");
  await page.getByLabel("Número que dice tu amigo").fill("3");
  await click(page, "Siguiente");
  await click(page, "Elegir qué doy");
  await expect(page.getByRole("button", { name: "Puedo dar" }))
    .toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Buscar cromo")).toHaveValue("");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Cambiar", exact: true })).toBeInViewport();
  await page.screenshot({ path: "test-results/patio-give.png" });
  await click(page, "Doy 2");
  await click(page, "Revisar · Doy 1 · Recibo 1");
  await click(page, "Confirmar cambio");
  await click(page, "Mi colección");
  await expect(page.locator(".meter-label")).toContainText("2 de 570");
});

test("goes directly to review when there are no spares", async ({ page }) => {
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await click(page, "Modo patio");
  await page.getByLabel("Número que dice tu amigo").fill("3");
  await click(page, "Siguiente");
  await click(page, "Revisar cambio");
  await expect(page.getByRole("button", { name: "Es un regalo" })).toBeVisible();
});
