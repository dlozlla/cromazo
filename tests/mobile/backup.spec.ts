import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "playwright/test";

const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

test("saves a backup, restores it in another profile and undoes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const progress = page.locator(".meter-label");
  await click(page, "Añadir 7");
  await expect(progress).toContainText("1 de 570");
  await click(page, "Añadir 7");
  await expect(page.locator(".numbers")).toContainText("1 Repe");
  await click(page, "Más opciones");
  await click(page, "Copia de seguridad");
  const waiting = page.waitForEvent("download");
  await click(page, "Guardar archivo");
  const download = await waiting;
  expect(download.suggestedFilename()).toMatch(
    /^cromazo-laliga-es-2526-\d{4}-\d\d-\d\d\.json$/,
  );
  const text = await readFile(await download.path(), "utf8");
  expect(JSON.parse(text).quantities).toEqual({ par: 2 });
  await expect(page.getByLabel("O copia este texto")).toHaveValue(text);
  const layout = await page.evaluate(() => ({
    overflow:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
    small: Array.from(document.querySelectorAll("main button"))
      .filter((b) => b.getBoundingClientRect().height < 44)
      .map((b) => b.textContent),
  }));
  expect(layout).toEqual({ overflow: false, small: [] });
  await page.screenshot({ path: "test-results/backup.png", fullPage: true });

  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(progress).toContainText("0 de 570");
  await click(page, "Añadir 1");
  await expect(progress).toContainText("1 de 570");
  await click(page, "Más opciones");
  await click(page, "Copia de seguridad");
  const picker = page.getByLabel("Elige un archivo");
  await picker.setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("hola"),
  });
  await expect(page.locator("main [role=alert]")).toContainText("no parece una copia");
  await picker.setInputFiles({
    name: "good.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await expect(page.getByText("álbum de Verde")).toBeVisible();
  await expect(page.locator(".backup-row").last()).toContainText("1 → 2");
  await page.screenshot({ path: "test-results/backup-review.png" });
  await click(page, "Cancelar");
  await page.getByLabel("O pega el texto de una copia").fill(text);
  await click(page, "Revisar copia");
  await click(page, "Sustituir mi álbum");
  await expect(page.locator(".numbers")).toContainText("1 Repe");
  await page.reload();
  await page.getByLabel("Perfil", { exact: true }).selectOption("Verde");
  await expect(
    page.getByRole("article", { name: "7 Parada", exact: true }),
  ).toContainText("1 repe");
  await click(page, "Más opciones");
  await click(page, "Deshacer copia recuperada");
  await click(page, "Sí, deshacer");
  await expect(
    page.getByRole("article", { name: "7 Parada", exact: true }),
  ).toContainText("Me falta");
  await expect(
    page.getByRole("article", { name: "1 Escudo", exact: true }),
  ).toContainText("Tengo una");
});
