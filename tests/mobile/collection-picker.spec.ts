import { expect, test } from "playwright/test";

test("keeps the active album and season visible when scrolling and switching screens", async ({ page }) => {
  const selector = page.getByRole("combobox", { name: "Mis colecciones" });
  const title = page.locator(".catalog-name strong");
  const season = page.locator(".catalog-name small");
  const open = (name: string) => page.getByRole("button", { name, exact: true }).click();
  async function checkBar() {
    await expect(selector).toBeInViewport({ ratio: 1 });
    await expect(page.getByText("Elegir", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cambiar", exact: true })).toBeInViewport();
    expect(await selector.evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.height >= 44 && box.width >= 44 &&
        document.elementFromPoint(box.right - 20, box.top + box.height / 2) === el &&
        document.documentElement.scrollWidth <= innerWidth;
    })).toBe(true);
  }

  await page.goto("/");
  await expect(page.locator(".meter-label")).toBeVisible();
  await expect(title).toHaveText("Adrenalyn XL LaLiga");
  await expect(season).toContainText("2025/26");
  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 812 });
    await checkBar();
    await page.screenshot({ path: "test-results/picker-" + width + ".png" });
  }
  await page.evaluate(() => window.scrollTo(0, 1300));
  await expect(page.locator(".brand")).not.toBeInViewport();
  await checkBar();
  await selector.selectOption("mgk-es-2627");
  await expect(title).toHaveText("MegaCracks");
  await expect(season).toContainText("2026/27");
  await open("Abrir sobre");
  const section = page.getByRole("combobox", { name: "Sección", exact: true });
  await expect(section).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 1600));
  await checkBar();
  await expect(section).toBeInViewport();
  expect(await section.evaluate(el => el.getBoundingClientRect().top >=
    document.querySelector(".catalog-bar")!.getBoundingClientRect().bottom)).toBe(true);
  await page.screenshot({ path: "test-results/picker-grid.png" });
  await selector.selectOption("este-es-2627");
  await expect(title).toHaveText("Liga Este");
  await open("Cambiar");
  await page.setViewportSize({ width: 375, height: 420 });
  await checkBar();
  await expect(title).toHaveText("Liga Este");
  await page.screenshot({ path: "test-results/picker-short.png" });
  await page.reload();
  await expect(title).toHaveText("Liga Este");
  await expect(page.locator(".meter-label")).toContainText("0 de 663");
});
