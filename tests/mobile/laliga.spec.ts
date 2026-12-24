import { expect, test } from "playwright/test";

test("starts with the real album, keeps the sample and counts Plus but excludes stadiums", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByLabel("Buscar cromo");
  const progress = page.locator(".meter-label");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(progress).toContainText("0 de 570");
  await button("Equipos").click();
  await expect(page.locator("#team-picker .team-badge")).toHaveCount(20);
  await expect(
    page.locator("#team-picker .team-badge").first(),
  ).toHaveAttribute("aria-hidden", "true");
  await page.getByRole("button", { name: /^D. Alavés/ }).click();
  await expect(page.locator(".team-trigger .team-badge")).toHaveAttribute(
    "data-code",
    "ALA",
  );
  await button("Quitar equipo").click();
  await search.fill("7");
  await expect(page.locator("article")).toHaveCount(2);
  await button("Añadir 7 BIS").click();
  await expect(progress).toContainText("1 de 570");
  await page.locator(".numbers").click();
  await expect(page.locator(".breakdown")).toContainText(
    "478 iniciales + 92 de Plus",
  );
  await page.locator(".numbers").click();
  await search.fill("1bis");
  await button("Añadir 1 BIS").click();
  await expect(page.locator(".numbers")).toContainText("2 Tengo");
  await expect(progress).toContainText("1 de 570");
  await page.reload();
  await expect(progress).toContainText("1 de 570");
  await search.fill("7bis");
  await expect(page.locator("article")).toContainText("Tengo una");
  await button("Me faltan").click();
  await expect(page.locator("article")).toHaveCount(0);
  await page.getByLabel("Mis colecciones").selectOption("liga");
  await expect(progress).toContainText("4 de 7");
  await expect(
    page.getByRole("article", { name: "7 BIS Garcés" }),
  ).toContainText("Me falta");
  await page.getByLabel("Mis colecciones").selectOption("laliga-es-2526");
  await expect(progress).toContainText("1 de 570");
  await button("Abrir sobre").click();
  await button("Cuadrícula").click();
  await expect(page.locator(".pack-grid button")).toHaveCount(590);
  await expect(page.locator(".squad .team-badge")).toHaveCount(20);
  await button("Añadir al lote 522").click();
  await button("Revisar sobres").click();
  await expect(page.locator("article")).toContainText("522 · Pedri");
});
