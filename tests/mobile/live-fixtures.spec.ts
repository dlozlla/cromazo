import { expect, test, type Page } from "playwright/test";

const match = (id: string, home: string, away: string, at: string) => ({
  idEvent: id,
  idLeague: "4335",
  intRound: "18",
  strSeason: "2026-2027",
  strHomeTeam: home,
  strAwayTeam: away,
  strTimestamp: at,
  strPostponed: "no",
});
const events = [
  match("1", "Rayo Vallecano", "Atlético Madrid", "2027-01-02T13:00:00"),
  match("2", "Málaga", "Elche", "2027-01-03T17:30:00"),
  match("3", "Real Betis", "Deportivo Alavés", "2027-01-04T20:00:00"),
];
const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
test.use({ timezoneId: "Europe/Madrid" });

test("shows the real matchday, follows a favorite and keeps it offline", async ({
  page,
}) => {
  let online = true;
  let calls = 0;
  await page.route("https://www.thesportsdb.com/**", (route) => {
    calls++;
    return online ? route.fulfill({ json: { events } }) : route.abort();
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await click(page, "Partidos");
  await expect(page.getByText("LaLiga · Jornada 18")).toBeVisible();
  await expect(page.locator(".fixture")).toHaveCount(3);
  await expect(page.locator(".fixture time").first()).toContainText("14:00");
  await expect(page.getByText(/ficticios/)).toHaveCount(0);
  await click(page, "Añadir a favoritos a D. Alavés");
  await expect(page.locator(".shortcuts button")).toContainText(
    "Real Betis – D. Alavés",
  );
  await expect(page.locator(".shortcuts button")).toContainText("21:00");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "test-results/live-fixtures.png" });
  await click(page, "Ver cromos de Málaga CF");
  await expect(
    page.getByText("Este equipo no tiene cromos en la colección 2025-26."),
  ).toBeVisible();
  const before = calls;
  await page.reload();
  await click(page, "Partidos");
  await expect(page.locator(".fixture")).toHaveCount(3);
  expect(calls).toBe(before);

  online = false;
  await page.evaluate(() => {
    const key = "cromazo.matchday-v1";
    const saved = JSON.parse(localStorage.getItem(key)!);
    localStorage.setItem(key, JSON.stringify({ ...saved, updatedAt: 0 }));
  });
  await page.reload();
  await click(page, "Partidos");
  await expect(page.getByText(/últimos datos guardados/)).toBeVisible();
  await expect(page.locator(".fixture")).toHaveCount(3);
});

test("explains a failed first load and retries", async ({ page }) => {
  let online = false;
  await page.route("https://www.thesportsdb.com/**", (route) =>
    online ? route.fulfill({ json: { events } }) : route.abort(),
  );
  await page.goto("/");
  await click(page, "Partidos");
  await expect(page.getByText(/Comprueba la conexión/)).toBeVisible();
  await expect(page.locator(".fixture")).toHaveCount(0);
  online = true;
  await click(page, "Reintentar");
  await expect(page.locator(".fixture")).toHaveCount(3);
});

test("keeps occasional album actions in a menu", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const setup = page.getByRole("button", { name: "Añadir mi colección" });
  await expect(setup).toBeVisible();
  await click(page, "Añadir 7");
  await expect(setup).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Copia de seguridad" }),
  ).toHaveCount(0);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: "test-results/home-clean.png" });
  await click(page, "Más opciones");
  await expect(setup).toHaveCount(1);
  await page.screenshot({ path: "test-results/home-menu.png" });
  await click(page, "Copia de seguridad");
  await expect(
    page.getByRole("heading", { name: "Copia de seguridad" }),
  ).toBeVisible();
});
