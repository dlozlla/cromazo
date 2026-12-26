import { expect, test } from "playwright/test";

test("serves the static app with deployment headers and only exported files", async ({
  page,
  request,
}) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/content security policy/i.test(message.text()))
      violations.push(message.text());
  });
  const response = await page.goto("/?preview=1");
  const headers = response!.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  const policy = headers["content-security-policy"].split("; ");
  expect(policy).toContain("connect-src 'self' https://www.thesportsdb.com");
  expect(policy).toContain("frame-ancestors 'none'");
  await expect(page.locator(".meter-label")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cambiar" })).toBeInViewport();
  expect(violations).toEqual([]);
  expect((await request.head("/icon.png?v=1")).headers()["content-type"]).toBe("image/png");
  for (const path of ["/package.json", "/.env", "/preview/Cromazo.html", "/docs/PROGRESS.md"])
    expect((await request.get(path)).status()).toBe(404);
  expect((await request.post("/")).status()).toBe(404);
});
