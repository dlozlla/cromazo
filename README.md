# Cromazo

A mobile-first Spanish demo for managing physical football trading cards. It has the [Spanish Adrenalyn XL 2025–26, MegaCracks and Liga Este 2026–27 catalogs](docs/CATALOG.md), local collector profiles, pack entry and two-sided trades. There is no sign-in or paid service. Only the real fixtures need an internet connection.

For a new session or an iPhone cloud task, start with [HANDOFF.md](HANDOFF.md).

## Run locally

Use Node.js 26.12.0 (see `.nvmrc`) and its bundled npm. With nvm installed, run the following from the project root.

```sh
nvm install
nvm use
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [Cromazo on localhost](http://127.0.0.1:3000). For a production build, run `npm run build` then `npm start`. This serves the static export in `out/` on 127.0.0.1 port 3000. Use `npm start -- --hostname 127.0.0.1 --port 3100` for another port. Restart the server after rebuilding. See [release checks](docs/ARCHITECTURE.md#static-release). No environment file is required. Tailwind utilities and base styles are compiled before dev, build and the portable preview. Restart dev after introducing new utility classes.

For a quick desktop trial without a server, run `npm run preview:file` and open `preview/Cromazo.html` in a browser with IndexedDB. This generated file embeds the same React screens, styles and logo. Local-file storage varies by browser. Use the same HTTP origin and browser profile for repeatable persistence tests. This preview does not install a PWA.

## Try on an iPhone

1. On a trusted private Wi-Fi network, run `npm run iphone` from the Mac after setup. It builds a snapshot and serves the demo and icons over HTTP on port 4173. Anyone who can reach that address can open the demo. Keep the trial free of sensitive information.
2. Keep the Mac awake and Terminal open. Connect the phone to the same network. Open the printed URL in Safari or scan `preview/iPhone.svg` from the Mac screen if the command generated it. If the page cannot load, check local network access and whether the Wi-Fi isolates devices.
3. In Safari use **Compartir → Añadir a pantalla de inicio**, enable **Abrir como app web** if offered and tap **Añadir**. See [Apple's instructions](https://support.apple.com/es-es/guide/iphone/iphea86e5236/ios). Launch from the icon before entering cards. Safari and a Home Screen app may have separate storage.
4. In a fresh Azul album add 7 BIS, close and reopen from the same icon and check **Tengo una**. Use **Deshacer** to restore the previous count.

Stop with Control+C. Run `npm run preview:file` after UI or catalog edits and reload on the phone. Restart the server after server changes. The shortcut needs the Mac and network. A different IP address changes the storage origin and requires a new shortcut. The trial has no offline support or cross-device sync.

## Try it

Open **Perfil → Gestionar perfiles** to choose an alias and icon. Try adding 1 and 1P separately in MegaCracks (762 slots). In Liga Este (663 slots) choose a team for repeated numbers. Every listed variant counts in both albums.

Profiles start empty in the real LaLiga album. Its goal is 478 initial cards and 92 Plus cards. The 20 stadium BIS cards are optional. Search for 122 to see both Rodri Mendoza and Morente. Try 122 BIS and 123 BIS together. Expand the statistics strip to check the Elche total. See [catalog sources and import](docs/CATALOG.md).

For the following regression exercises, choose **Mis colecciones → Muestra · 7 cromos**. This separate album retains the original demo quantities and edits. The selector remembers the collection for this tab.

1. **Azul** starts with one 7, one 473, one 478 and two 479s in the seven-card sample. **Verde** and the synthetic collection are initially empty. Use the header to switch. Tap the statistics strip for physical totals and team counts.
2. In **Mi colección**, tap **Equipos**, type `alaves` and choose **D. Alavés**. Compare **Me faltan** (7 BIS), **Tengo** (7 shows **Tengo una**, 479 shows **1 repe**) and **Repes** (479 only). Clear the team with ×. Use **+** and **−** on a card to adjust its quantity. **Deshacer** reverses the last edit.
3. In **Abrir sobre**, enter `474, 473, 474` in a fresh Azul album. Check Nuevo, Repe, Repe, save and reload. The two players now have two copies each. Reopen the pack screen to undo the batch.
4. In **Cambiar**, give one 479 with **Doy**. Tap **Revisar** and **Seguir cambiando**. Add 477 with **Recibo**. Review again, adjust quantities or remove cards. **Confirmar cambio** saves both sides together. **Cancelar** empties the basket. Only the album screen can correct a last copy down to zero.
5. In **Partidos**, star **D. Alavés** and **Real Madrid**. Both appear above the complete sample list. Tap a team or shortcut to check its cards. Stars persist per profile and collection. In the test collections the three fixtures are fictional and rotate every Monday. The real album loads the next LaLiga matchday from TheSportsDB and keeps the last copy offline.

### Register several packs together

Open **Abrir sobre → Cuadrícula**. Tap each card number once per copy in its team section. Choose a team from **Todos los equipos** to narrow the grid. **En el lote** counts that team’s copies. The summary and review cover every team, including **Sin equipo**. Use **Quitar último** for a slip or **Revisar sobres** to change individual quantities. **Seguir añadiendo** resumes the same batch. **Guardar sobres** saves it together. **Deshacer último sobre** reverses the whole batch. Switch to **Por número** to type or paste a list using spaces, commas or line breaks. For example, `474 473 7 BIS 474` adds four entries.

### Start with an existing album

In a fresh **Verde** profile open **Añadir mi colección**. Mark 7 and 7 BIS under **D. Alavés**. Open **Mis repes**, tap 7 and type 4. **Revisar colección** should show two album slots, four extras and six cards. Return to edit, cancel or **Guardar colección**. Choose **Más opciones → Deshacer alta de colección** and then **Sí, deshacer** to revert the batch. **Cancelar** closes the confirmation. Existing slots are locked and their extra counts are prefilled. Enter the full number of extras, excluding the album copy.

### Back up a collection

Open **Mi colección → Más opciones → Copia de seguridad**. Use **Guardar archivo** or **Copiar texto**. To restore, choose the same collection and the profile to fill, pick the file or paste the text, review the totals and tap **Sustituir mi álbum**. This replaces the album and never adds to it. **Más opciones → Deshacer copia recuperada** reverses it. Export before changing the phone address, browser or device, because each keeps separate data.

### Patio mode and gifts

Open **Cambiar → Modo patio**. Type each number a friend reads aloud and tap **Siguiente**. A missing card turns the screen green and joins **Me sirven**. **Elegir qué doy** moves the list to **Recibo** and opens **Puedo dar**. Tap **Doy** on the spares you want to offer and review both totals. If there are no available spares, **Revisar cambio** opens the review directly. For a gift, leave one side of the trade empty and choose **Es un regalo**.

In Liga Este, tap **Abrir sobre → Por equipo → RMA → 1**, then **BAR → 1**. Alternatively paste `Real Madrid 1 4 7 BIS` and `Barcelona 1 3` on separate lines. Review before saving. In **Modo patio**, tap **Cambiar equipo** to move on. In MegaCracks choose **Sección → Autógrafos** in **Mi colección**. Open **Abrir sobre** to see the same section in the grid. Pick **Todas las secciones** to browse the full album.

## Verify

```sh
npm run catalog
npm run lint
npm run typecheck
npm test
npm run build
./node_modules/.bin/playwright install chromium
npm run test:integration
npm run test:e2e
```

The two Playwright suites use a production build and start a temporary server on 127.0.0.1 port 3198. Integration tests exercise IndexedDB inside Chromium. Mobile journeys use touch emulation and save screenshots in `test-results/`. Run `./node_modules/.bin/playwright test` to execute both suites together. Check the [verification matrix](docs/IMPLEMENTATION_PLAN.md#verification-matrix) and [actual results](docs/PROGRESS.md#validation) separately.

## Limits

- Counts and undo records are local to the current browser origin, profile and collection. Clearing site data loses the album unless you exported a backup. There is no authentication, cloud backup, cross-device sync or privacy barrier between local profiles.
- The real album covers the initial and Plus sets and optional stadiums. Other promotions and card images are excluded. The two test collections keep their own data.
- Pack entries, the trade basket and the patio list survive reloads in the same tab when session storage is available. Return to the same profile, collection and section to resume. Closing the tab can lose these drafts. Album setup stays in memory and clears on reload or a change of album. Undo is limited to the last operation of each kind per album and rejects conflicting changes. Review receipts retain snapshots in this small demo.
- Screen designs and labels are provisional. Automatic matching against a friend's list is a proposal. See the [product brief](docs/PRODUCT.md) and [roadmap](docs/ROADMAP.md).
