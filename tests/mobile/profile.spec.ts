import { expect, test } from "playwright/test";

test("remembers the last profile without switching other open tabs", async ({
  page,
  context,
}) => {
  await page.goto("/");
  const profile = page.getByLabel("Perfil", { exact: true });
  await expect(profile).toHaveValue("Azul");
  const other = await context.newPage();
  await other.goto("/");
  await expect(other.locator(".meter-label")).toBeVisible();

  await profile.selectOption("Verde");
  await page.getByRole("button", { name: "Añadir 7", exact: true }).click();
  await expect(page.locator(".meter-label")).toContainText("1 de 570");
  await page.reload();
  await expect(profile).toHaveValue("Verde");
  await expect(page.locator(".meter-label")).toContainText("1 de 570");

  await other.getByRole("button", { name: "Equipos", exact: true }).click();
  await other.getByRole("button", { name: "Abrir sobre" }).click();
  await expect(other.getByLabel("Perfil", { exact: true })).toHaveValue("Azul");
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto("/");
  await expect(reopened.getByLabel("Perfil", { exact: true })).toHaveValue("Verde");
});

test("falls back to the first profile when the saved one is unknown", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("cromazo.profile", "missing"),
  );
  await page.goto("/");
  await expect(page.locator(".meter-label")).toBeVisible();
  await expect(page.getByLabel("Perfil", { exact: true })).toHaveValue("Azul");
});
