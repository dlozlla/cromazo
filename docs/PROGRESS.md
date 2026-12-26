# Project handoff

_Last updated 2026-12-26_

**Phase 8 · Static release preparation. The export passed local checks.** The app runs locally with no accounts. The prototype branch is on GitHub. Deployment is pending.

## Resume here

1. Read [AGENTS.md](../AGENTS.md), this file, [DECISIONS](DECISIONS.md) and [Next work](IMPLEMENTATION_PLAN.md#next-work), which holds the ordered task list with owners.
2. Use the SHA-256 checkout described in [repository setup](#repository-setup) for GitHub work. The maintainer handles commits and pushes. The first pull request is pending.
3. **Next steps** — check GitHub CI, review the fixture provider terms and confirm the Vercel project before deployment. Then prepare the [2026–27 albums](CATALOG.md#next-collections). On the iPhone, try reloading a pack, a trade and a patio list in the same tab before confirming.

**Direction agreed on 2026-12-24.** Backup first, then a release without accounts, then a trial with friends. Accounts and cloud storage follow only if that trial supports them ([D27 and D28](DECISIONS.md#backup-and-early-release)).

**More than one assistant.** Sessions with different assistants share this folder. Work in one at a time and update this file before switching. Keep personal information out of public files.

## Open questions

| Question | Who decides |
| --- | --- |
| How are profiles added, renamed and deleted? Do they have a color or a drawing? | Creator |
| Is the **⋯** menu understood without an explanation? | Creator, by trying it |
| Would a personal value per card help, as in "this one is worth 3"? See the [idea](PRODUCT.md#proposed-next-features). | Creator |
| Which updates and special cards count toward completing MegaCracks and Liga Este 2026–27? | Creator |
| Do the TheSportsDB terms allow the public release? | Supervising adult |
| Which GitHub no-reply address and Vercel account? | Supervising adult |

## Repository setup

- On 2026-12-25, the maintainer supplied the public GitHub remote and reserved the first push for manual execution. Its `main` already contains an Apache License. The remote uses SHA-256 object IDs and the original local checkout uses SHA-1, so a fetch between them fails.
- The adjacent `cromazo-github` checkout uses the remote's object format. Its `feature/local-prototype` branch starts from `origin/main` and carries the two project commits with new IDs and locally verified SSH signatures. Both project trees matched the originals byte for byte, and the original checkout and its commit IDs were retained. Git uses the Homebrew executable, and the separate Apple Command Line Tools are selected.
- The new checkout has a repository-local neutral Git identity. Keep it until the maintainer supplies a GitHub no-reply address. The first manual push is visible on GitHub.
- The first push of `feature/local-prototype` reached `dd4bb7c`. Open a pull request into `main` to run Checks. The workflow uses `actions/checkout@v7` to support the remote's object format. Once `ci` has reported, require pull requests and that check as described in the [repository requirements](ARCHITECTURE.md#confirmed-quality-and-repository-requirements).

## Completed

- Prepared the [static export](ARCHITECTURE.md#static-release) with shared deployment headers and a local server. [D34](DECISIONS.md#release-and-season-priorities) records the current-season backlog. The new catalogs still need review and implementation.

- Implemented [D33](DECISIONS.md#draft-recovery) on `feature/local-prototype` in the SHA-256 checkout.

- Preserved the product scope, roles and roadmap. The creator selected the [blue C](DESIGN.md#approved-direction) and approved transparent gaps in the dark version. The original drawing and unused drafts are outside the public files.
- Implemented the [local contract](ARCHITECTURE.md#local-repository-contract) with IndexedDB under D16. The Next.js app has two synthetic profiles, two independent sample catalogs, lookup, direct quantity edits, filters, progress, pack preview and undo, and reviewed multi-card trades.
- Added a lockfile, CI definition, domain tests, browser integration and mobile journeys. Git ignores the private speaker note, generated previews, logs, test results and build outputs.
- Implemented [D17](DECISIONS.md#first-trial-feedback) after the first trial. **Equipos** opens team lookup directly. The editable trade basket supports partial review, repeated returns to search and visits to the album. Only confirmation writes the trade.
- Implemented [D18 and D19](DECISIONS.md#initial-duplicate-entry). **Añadir mi colección** includes the team grid, numeric input for total extras, reversible review and one atomic save with batch undo. See [the demo exercise](../README.md#start-with-an-existing-album).
- Added the local [D20 trial](PRODUCT.md#weekly-fixtures). The test collections show the current Monday–Sunday week with three rotating fictional fixtures. Favorite teams stay visible as shortcuts and in the full list. Both links show the active album's team breakdown.
- Applied [D21](DECISIONS.md#quantity-filters) to **Mi colección** and **Partidos** after trial feedback. The four filters have larger labels. **Tengo una** remains a card status. **Tengo** includes all owned cards and **Repes** isolates duplicates.
- Added [D22](PRODUCT.md#multi-pack-entry). **Abrir sobre** offers **Por número** and **Cuadrícula** with one shared draft, per-card counts, new and duplicate totals, editable review, batch save and undo.
- Applied [D23](DECISIONS.md#pack-teams) to the grid. It now shares team grouping with album setup, includes a sticky selector and shows team subtotals. Review and saving include every team.
- Added a [local phone preview](../README.md#try-on-an-iphone) with a QR code when supported, Home Screen icon and inventory writes on local HTTP. The team confirmed on several attempts that the saved card was still present after reopening Cromazo on the iPhone.
- Implemented [D24](DECISIONS.md#album-controls). Removed **Alta rápida** and kept **Equipos**, per-card quantity controls, undo and album setup.

- Implemented [D25](DECISIONS.md#season-completion) and the [season import](CATALOG.md). New LaLiga albums start empty. 478 initial cards and 92 Plus cards count. The 20 stadium variants are optional. The seven-card sample, its edits and the fictional league remain separate.
- The updated phone server reads the latest generated HTML on each request. Restart the older snapshot server once with `npm run iphone`. Future UI updates only require `npm run preview:file` and a browser refresh.

- Added [D26](DECISIONS.md#batch-undo-and-team-icons). The batch undo asks for confirmation. The team selector, grids and fixtures have original team icons. Official crests remain pending an authorized source.
- Implemented [D27](ARCHITECTURE.md#backup-format). **Copia de seguridad** in **Mi colección** exports an album as a file or text and restores it with review and undo. Also corrected a browser test whose name search matched two cards in the real catalog.
- The app now reopens on the last profile, and profiles have a [stable ID](ARCHITECTURE.md#profile-identity) separate from their name. There is no rename screen yet.
- Implemented [D29 and D30](DECISIONS.md#real-fixtures-and-a-simpler-home). **Partidos** loads the real next matchday in the LaLiga album. **Más opciones** holds album setup, backup and their undo.
- Implemented [D31 and D32](DECISIONS.md#patio-mode-and-gifts). **Cambiar → Modo patio** answers each number a friend reads aloud and collects the missing cards. Trades accept one empty side as a confirmed gift.

## Limits and open decisions

- Backup, fixtures, patio mode and gifts have not been tried on a physical iPhone. iPhone browsers cannot vibrate, and the camera needed for QR scanning requires HTTPS.
- Follow the [phone trial](IMPLEMENTATION_PLAN.md#next-trial). Check the season album against physical cards, especially the [reconciled variants](CATALOG.md#reconciliation-notes). The original seven-card iPhone persistence check passed. The updated season still needs on-device confirmation.
- The import uses reviewed JSON. The source lists were available as extracted text. No original PDFs or artwork are bundled. Extra promotions remain out of scope. See [coverage](CATALOG.md#coverage-and-sources).
- Fixtures depend on a free third-party service whose publishing terms are unreviewed. Local data has no automatic backup. Export it by hand. Closing the tab can discard unconfirmed drafts. Discuss privacy and services before starting phase 6.
- Local tooling used Node 26.4.0 and npm 11.17.0. The installed binary lacks the LTS flag. Shell DNS access was unavailable. The [pinned LTS toolchain](ARCHITECTURE.md#phase-2-foundation) and Linux workflow remain unverified. The first lockfile was resolved using cached npm package metadata and archives. npm reports a deprecation warning for ESLint 9.
- Some assistant sandboxes cannot listen on localhost or launch Chromium. The full suite does run from an unrestricted shell on this Mac, in under a minute with `--workers=3`. Linux CI results and main protection are pending.

## Validation

- **2026-12-26, static export.** On local Node 26.4.0, lint, strict types, 76 unit tests, production export, portable preview and all 38 Playwright tests passed with three workers. Verified exported asset delivery, restricted file access, response headers, fixture requests with a simulated provider and mobile layouts. Hosted HTTPS, rollback and physical iPhone checks are pending.

- **2026-12-25, draft recovery.** Lint, strict types, 76 unit tests, production build, portable preview and 37 Playwright cases passed in a local copy based on the SHA-256 branch. Inspected the restored patio list in mobile Chromium. The first run used an outdated button name in the new test. Fixed the singular label and assertion, then reran the full browser suite. Physical iPhone checks are pending.

- **2026-12-24, backup, profiles, fixtures, menu, patio mode and gifts.** Lint, strict types, 73 unit tests, production build, portable preview and all 36 Playwright cases passed on the development Mac. A separate check through the phone server loaded ten real matches for round 18. Automated tests use a simulated service. The share sheet, file saving and copying on a physical iPhone remain unverified. Entries below are historical.

- Phase 5 passed lint, strict type checks, all 46 Vitest cases, the production build, portable preview and catalog validation. In an isolated copy, a reordered v3 import succeeded and ID remapping and version reuse were rejected. The local Node binary prints a module-type warning when loading the TypeScript adapter directly.
- Checked 569/570 with all stadiums and extras, the final Plus card, undo and 570/570 without stadiums. Verified the phone handler returns the v2 HTML. In isolated Chrome at 375 and 390 CSS pixels, inspected the counters, found 122 and 122 BIS, saved only the variant and confirmed 522 as Pedri in pack review. Reloading the temporary 478 target in v2 retained that saved variant and showed 1 of 570.
- The updated Playwright suite lists 28 cases. The sandbox blocked the server on port 3198 before test execution (EPERM). The previous 26 cases passed in a regular Mac Terminal before the phone and catalog changes. Device keyboard, screen reader, future schema upgrades, cloud accounts and delivery remain unverified.

- D26 passed lint, strict type checks, 46 unit tests, production build and portable preview. Chrome at 390 CSS pixels confirmed modal focus, cancel, batch reversal and opening a club from fixtures. The focused Playwright rerun was blocked before execution by EPERM when starting the local server.
