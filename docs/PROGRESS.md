# Project handoff

_Last updated 2026-12-24_

**Phase 5b · Backup implemented, ready for device review.** The first local baseline is being prepared. See [repository setup](#repository-setup) for the current Git status.

## Resume here

**Next action.** Follow [Next work](IMPLEMENTATION_PLAN.md#next-work). The team agreed on 2026-12-24 to ship backup first, then a release without accounts, and to add accounts only if the trial with friends supports it ([D27 and D28](DECISIONS.md#backup-and-early-release)). The creator has yet to choose from the [proposed features](PRODUCT.md#proposed-next-features).

**More than one assistant.** Sessions with different assistants share this folder. Work in one at a time and update this file before switching. There are no commits yet, so the working folder is the only copy.

Read [AGENTS.md](../AGENTS.md), [DECISIONS](DECISIONS.md) and the [current plan](IMPLEMENTATION_PLAN.md). See the [README](../README.md) to start the production build or generate a single-file preview. Use [the trial tasks](IMPLEMENTATION_PLAN.md#next-trial) for creator feedback. Keep all personal information out of public files.

## Repository setup

The working tree was reviewed on the unborn `feature/local-prototype` branch. The sandbox denied Git's write to `.git/index.lock`. The workspace has no configured remote. Use the local Git installation to create the initial commit and name the first shared branch `main`. An isolated trial commit passed Git's integrity check and pushed to an empty local bare remote. A clean offline install, strict type checking, lint, 46 unit tests, production build and preview generation passed in the temporary copy.

On the development Mac, the selected Xcode fails to load when the system Git launcher invokes it. `DEVELOPER_DIR=/Library/Developer/CommandLineTools` successfully selects the installed command-line Git for the current shell.

Create an empty GitHub repository before connecting `origin`. Confirm the owner and visibility, and use the maintainer's GitHub no-reply address for public commit metadata. Push the initial baseline only with authorization. Once GitHub Actions has reported `ci` on `main`, require pull requests and that status check according to the [repository requirements](ARCHITECTURE.md#confirmed-quality-and-repository-requirements).

## Completed

- Preserved the product scope, roles and roadmap. The creator selected the [blue C](DESIGN.md#approved-direction) and approved transparent gaps in the dark version. The original drawing and unused drafts are outside the public files.
- Implemented the [local contract](ARCHITECTURE.md#local-repository-contract) with IndexedDB under D16. The Next.js app has two synthetic profiles, two independent sample catalogs, lookup, direct quantity edits, filters, progress, pack preview and undo, and reviewed multi-card trades.
- Added a lockfile, CI definition, domain tests, browser integration and mobile journeys. Git ignores the private speaker note, generated previews, logs, test results and build outputs.
- Implemented [D17](DECISIONS.md#first-trial-feedback) after the first trial. **Equipos** opens team lookup directly. The editable trade basket supports partial review, repeated returns to search and visits to the album. Only confirmation writes the trade.
- Implemented [D18 and D19](DECISIONS.md#initial-duplicate-entry). **Añadir mi colección** includes the team grid, numeric input for total extras, reversible review and one atomic save with batch undo. See [the demo exercise](../README.md#start-with-an-existing-album).
- Added the local [D20 trial](PRODUCT.md#weekly-fixtures). **Partidos** shows the current Monday–Sunday week and rotates three fictional fixtures. Favorite teams stay visible as shortcuts and in the full list. Both links show the active album's team breakdown.
- Applied [D21](DECISIONS.md#quantity-filters) to **Mi colección** and **Partidos** after trial feedback. The four filters have larger labels. **Tengo una** remains a card status. **Tengo** includes all owned cards and **Repes** isolates duplicates.
- Added [D22](PRODUCT.md#multi-pack-entry). **Abrir sobre** offers **Por número** and **Cuadrícula** with one shared draft, per-card counts, new and duplicate totals, editable review, batch save and undo.
- Applied [D23](DECISIONS.md#pack-teams) to the grid. It now shares team grouping with album setup, includes a sticky selector and shows team subtotals. Review and saving include every team.
- Added a [local phone preview](../README.md#try-on-an-iphone) with a QR code when supported, Home Screen icon and inventory writes on local HTTP. The team confirmed on several attempts that the saved card was still present after reopening Cromazo on the iPhone.
- Implemented [D24](DECISIONS.md#album-controls). Removed **Alta rápida** and kept **Equipos**, per-card quantity controls, undo and album setup.

- Implemented [D25](DECISIONS.md#season-completion) and the [season import](CATALOG.md). New LaLiga albums start empty. 478 initial cards and 92 Plus cards count. The 20 stadium variants are optional. The seven-card sample, its edits and the fictional league remain separate. The fictional schedule now includes all 20 real clubs.
- The updated phone server reads the latest generated HTML on each request. Restart the older snapshot server once with `npm run iphone`. Future UI updates only require `npm run preview:file` and a browser refresh.

- Added [D26](DECISIONS.md#batch-undo-and-team-icons). The batch undo asks for confirmation. The team selector, grids and fixtures have original team icons. Official crests remain pending an authorized source.
- Implemented [D27](ARCHITECTURE.md#backup-format). **Copia de seguridad** in **Mi colección** exports an album as a file or text and restores it with review and undo. Also corrected a browser test whose name search matched two cards in the real catalog.

## Limits and open decisions

- Follow the [phone trial](IMPLEMENTATION_PLAN.md#next-trial). Check the season album against physical cards, especially the [reconciled variants](CATALOG.md#reconciliation-notes). The original seven-card iPhone persistence check passed. The updated season still needs on-device confirmation.
- The import uses reviewed JSON. The source lists were available as extracted text. No original PDFs or artwork are bundled. Extra promotions remain out of scope. See [coverage](CATALOG.md#coverage-and-sources).
- No live schedule source has been selected. [Matching a friend's duplicates](PRODUCT.md#proposed-trade-matching) remains an idea. Local data has no automatic backup. Export it by hand. A reload returns to the **Azul** profile and discards pack and trade drafts. Discuss privacy and services before starting phase 6.
- Local tooling used Node 26.4.0 and npm 11.17.0. The installed binary lacks the LTS flag. Shell DNS access was unavailable. The [pinned LTS toolchain](ARCHITECTURE.md#phase-2-foundation) and Linux workflow remain unverified. The first lockfile was resolved using cached npm package metadata and archives. npm reports a deprecation warning for ESLint 9.
- This shell cannot listen on localhost or launch Chromium. Run browser checks in a regular Mac terminal as described in the README. GitHub synchronization, CI results and main protection remain pending authorization and remote setup.

## Validation

- **2026-12-24, backup.** Lint, strict types, 66 unit tests, production build, portable preview and all 29 Playwright cases passed on the development Mac. The share sheet, file saving and copying on a physical iPhone remain unverified. Entries below are historical.

- Phase 5 passed lint, strict type checks, all 46 Vitest cases, the production build, portable preview and catalog validation. In an isolated copy, a reordered v3 import succeeded and ID remapping and version reuse were rejected. The local Node binary prints a module-type warning when loading the TypeScript adapter directly.
- Checked 569/570 with all stadiums and extras, the final Plus card, undo and 570/570 without stadiums. Verified the phone handler returns the v2 HTML. In isolated Chrome at 375 and 390 CSS pixels, inspected the counters, found 122 and 122 BIS, saved only the variant and confirmed 522 as Pedri in pack review. Reloading the temporary 478 target in v2 retained that saved variant and showed 1 of 570.
- The updated Playwright suite lists 28 cases. The sandbox blocked the server on port 3198 before test execution (EPERM). The previous 26 cases passed in a regular Mac Terminal before the phone and catalog changes. Device keyboard, screen reader, future schema upgrades, cloud accounts and delivery remain unverified.

- D26 passed lint, strict type checks, 46 unit tests, production build and portable preview. Chrome at 390 CSS pixels confirmed modal focus, cancel, batch reversal and opening a club from fixtures. The focused Playwright rerun was blocked before execution by EPERM when starting the local server.
