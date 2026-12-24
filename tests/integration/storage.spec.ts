import { test, expect } from "playwright/test";
import { buildSync } from "esbuild";

const source = buildSync({
  stdin: {
    contents: `
  export {localRepository} from "./adapters/indexed-db";
  export {catalogs} from "./adapters/catalogs";`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: "iife",
  globalName: "fixture",
  write: false,
}).outputFiles[0].text;

declare const fixture: typeof import("../../adapters/indexed-db") &
  typeof import("../../adapters/catalogs");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.addScriptTag({ content: source });
});
test("deduplicates retries, detects conflicts and rolls back an invalid exchange", async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const db = fixture.localRepository("receipts");
    const scope = { profile: "Verde", catalog: fixture.catalogs[0] };
    const op = {
      operation: "op",
      revision: 0,
      command: { kind: "pack", ids: ["vin", "vin"] },
    } as const;
    const commit = (id: string) =>
      db.commit(scope, {
        ...op,
        operation: id,
        command: { ...op.command, ids: [...op.command.ids] },
      });
    const receipts = await Promise.all([commit("op"), commit("op")]);
    const rejected = await Promise.allSettled([
      commit("different"),
      db.commit(scope, {
        operation: "op",
        revision: 0,
        command: { kind: "pack", ids: ["cam"] },
      }),
      db.commit(scope, {
        operation: "bad",
        revision: 1,
        command: { kind: "trade", give: { vin: 2 }, take: { inv: 1 } },
      }),
    ]);
    return {
      revisions: receipts.map((a) => a.revision),
      errors: rejected.map((p) => p.status),
      data: await db.load(scope),
    };
  });
  expect(result.revisions).toEqual([1, 1]);
  expect(result.errors).toEqual(["rejected", "rejected", "rejected"]);
  expect(result.data.quantities).toEqual({ vin: 2 });
});
test("keeps stable IDs across reordering and scopes undo to one profile", async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const db = fixture.localRepository("revision");
    const catalog = fixture.catalogs[0];
    const a = { profile: "A", catalog },
      b = { profile: "B", catalog };
    const updated = {
      profile: "A",
      catalog: {
        ...catalog,
        version: "2",
        cards: [...catalog.cards].reverse(),
      },
    };
    for (const scope of [a, b])
      await db.commit(scope, {
        operation: "same",
        revision: 0,
        command: { kind: "pack", ids: ["gar"] },
      });
    const reordered = await db.load(updated);
    await db.commit(updated, {
      operation: "undo",
      revision: reordered.revision,
      command: { kind: "undo", target: "pack", operation: "same" },
    });
    return [
      reordered.quantities.gar,
      (await db.load(updated)).quantities.gar,
      (await db.load(b)).quantities.gar,
    ];
  });
  expect(result).toEqual([1, 0, 1]);
});
test("aborts both writes on storage failure and permits a retry", async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const db = fixture.localRepository("failure");
    const scope = { profile: "A", catalog: fixture.catalogs[0] };
    const save = () =>
      db.commit(scope, {
        operation: "save",
        revision: 0,
        command: { kind: "pack", ids: ["gar"] },
      });
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
    const outcome = await Promise.allSettled([save()]);
    IDBObjectStore.prototype.add = add;
    return [
      outcome[0].status,
      (await db.load(scope)).revision,
      (await save()).revision,
    ];
  });
  expect(result).toEqual(["rejected", 0, 1]);
});

test("persists and reverses the complete pack across browser restarts", async ({
  playwright,
  baseURL,
}, testInfo) => {
  const path = testInfo.outputPath("browser-profile");
  const open = () =>
    playwright.chromium.launchPersistentContext(path, {
      viewport: { width: 375, height: 812 },
    });
  const first = await open();
  try {
    const tab = await first.newPage();
    await tab.goto(baseURL!);
    await tab.getByRole("button", { name: "Abrir sobre" }).click();
    await tab.locator("textarea").fill("474,473,474");
    await tab.getByRole("button", { name: "Guardar sobre" }).click();
    await expect(tab.getByText(/Sobre guardado/)).toBeVisible();
  } finally {
    await first.close();
  }
  const second = await open();
  try {
    const tab = await second.newPage();
    await tab.goto(baseURL!);
    await expect(
      tab.getByRole("article", { name: "474 Mbappé" }),
    ).toContainText("1 repe");
    await tab.getByRole("button", { name: "Abrir sobre" }).click();
    await tab.getByRole("button", { name: "Deshacer último sobre" }).click();
    await tab.getByRole("button", { name: "Mi colección" }).click();
    await expect(
      tab.getByRole("article", { name: "474 Mbappé" }),
    ).toContainText("Me falta");
  } finally {
    await second.close();
  }
});

test("allows only one writer at a given revision", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const db = fixture.localRepository("concurrent");
    const scope = { profile: "A", catalog: fixture.catalogs[0] };
    const write = (operation: string) =>
      db.commit(scope, {
        operation,
        revision: 0,
        command: { kind: "edit", id: "par", delta: 1 },
      });
    const outcomes = await Promise.allSettled([
      write("first"),
      write("second"),
    ]);
    return [
      outcomes.filter((o) => o.status === "fulfilled").length,
      (await db.load(scope)).quantities.par,
    ];
  });
  expect(result).toEqual([1, 1]);
});

test("keeps favorites separate from inventory and merges independent choices", async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const db = fixture.localRepository("favorite-teams");
    const scope = { profile: "Azul", catalog: fixture.catalogs[0] };
    const initial = await db.load(scope);
    await Promise.all(
      ["D. Alavés", "Real Madrid", "D. Alavés"].map((team) =>
        db.favorites(scope, { team, selected: true }),
      ),
    );
    const pinned = await db.favorites(scope);
    await db.favorites(scope, { team: "Real Madrid", selected: false });
    return {
      pinned: pinned.sort(),
      remaining: await db.favorites(scope),
      otherProfile: await db.favorites({ ...scope, profile: "Verde" }),
      otherCatalog: await db.favorites({
        ...scope,
        catalog: fixture.catalogs[1],
      }),
      unchanged:
        JSON.stringify(initial) === JSON.stringify(await db.load(scope)),
    };
  });
  expect(result).toEqual({
    pinned: ["D. Alavés", "Real Madrid"],
    remaining: ["D. Alavés"],
    otherProfile: [],
    otherCatalog: [],
    unchanged: true,
  });
});

test("adopts the approved Plus target only for the temporary initial-only preview", async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const repo = fixture.localRepository("plus-target");
    const catalog = fixture.catalogs.find((c) => c.id === "laliga-es-2526")!;
    const profile = "Verde";
    const previous = {
      ...catalog,
      version: "es-2025-26-v1",
      goal: catalog.cards
        .filter((c) => c.release === "Inicial")
        .map((c) => c.id),
    };
    await repo.commit(
      { profile, catalog: previous },
      {
        operation: "trial",
        revision: 0,
        command: { kind: "edit", id: "gar", delta: 1 },
      },
    );
    const upgraded = await repo.load({ profile, catalog });
    const reopened = await repo.load({ profile, catalog });
    return [
      upgraded.goal.length,
      upgraded.revision,
      reopened.revision,
      reopened.quantities.gar,
      reopened.undo.edit?.operation,
    ];
  });
  expect(result).toEqual([570, 2, 2, 1, "trial"]);
});
