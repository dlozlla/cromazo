import { readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { test, expect } from "playwright/test";

// Mount the real grid in isolation so the synthetic catalog never enters the demo.
test("can reach the last of 500 cards and switch teams without losing taps", async ({
  page,
}) => {
  const fixture = buildSync({
    stdin: {
      contents: `
      import {createRoot} from "react-dom/client";
      import {useState} from "react";
      import {Pack} from "./components/Pack";
      import {useSections} from "./components/SeasonPicker";
      import {emptyPack} from "./domain/pack";
      import {catalogs} from "./adapters/catalogs";
      const cards = Array.from({length:500},(_,i)=>({
        ...catalogs[0].cards[0], id:"sample-"+i, order:i, code:String(i+1), number:i+1,
        name:"Cromo "+(i+1), team:i<480 ? "Equipo "+(1+Math.floor(i/24)) : ""
      }));
      const catalog={...catalogs[0],id:"grid-test",cards,goal:cards.map(c=>c.id)};
      const album={quantities:{},goal:catalog.goal,undo:{},revision:0,catalogVersion:catalog.version};
      function Trial(){
        const [pack,setPack]=useState({...emptyPack,grid:true});
        const sections=useSections(cards,()=>{});
        return <Pack sections={sections} scope={{catalog,profile:"Verde"}} album={album} busy={false} pack={pack} setPack={setPack} save={async()=>false}/>;
      }
      createRoot(document.querySelector("main")).render(<Trial/>);
    `,
      loader: "tsx",
      resolveDir: process.cwd(),
    },
    bundle: true,
    jsx: "automatic",
    write: false,
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.setContent(
    '<!doctype html><html lang="es"><meta name="viewport" content="width=device-width, initial-scale=1"><body class="shell"><main></main></body></html>',
  );
  for (const path of ["app/generated.css", "app/styles.css"])
    await page.addStyleTag({ content: readFileSync(path, "utf8") });
  await page.addScriptTag({ content: fixture.outputFiles[0].text });
  await expect(page.locator(".pack-grid button")).toHaveCount(500);
  await expect(page.locator(".squad")).toHaveCount(21);
  const add = (code: string) =>
    page
      .getByRole("button", { name: "Añadir al lote " + code, exact: true })
      .click();
  await add("1");
  await add("500");
  const selector = page.getByLabel("Equipo de los sobres");
  await expect(selector).toBeInViewport();
  await selector.selectOption({ label: "Equipo 20" });
  await expect(page.locator(".pack-grid button")).toHaveCount(24);
  await add("480");
  await add("480");
  await expect(page.locator(".team-count")).toHaveText("En el lote · 2");
  await expect(page.locator(".pack-summary b")).toHaveText(["4", "3", "1"]);
  await expect(page.locator(".pack-grid")).toBeInViewport();
  await page.screenshot({ path: "test-results/large-team.png" });
});
