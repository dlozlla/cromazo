# Project handoff

_Last updated 2026-12-28_

**Phase 8 · Friend trial preparation.** The maintainer reports the first deployment on Vercel works. PR #2 merged at `77728e6`. This branch keeps the current collection visible and adds the [cloud handoff](../HANDOFF.md).

## Resume here

1. Read [AGENTS.md](../AGENTS.md), this file, [DECISIONS](DECISIONS.md) and [Next work](IMPLEMENTATION_PLAN.md#next-work), which holds the ordered task list with owners.
2. Use the SHA-256 checkout described in [repository setup](#repository-setup) for GitHub work. The maintainer handles commits and pushes. PR #1 merged at `f0b064c` and main CI passed. Current branch: `feature/visible-collection`, based on the merge of PR #2. Keep the new PR open for review.
3. **Next steps** — verify the active album while scrolling and switching screens in the iPhone preview, compare [season entries](CATALOG.md#next-collections) against physical cards and review fixture provider terms before wider sharing.

**Direction agreed on 2026-12-24.** Backup first, then a release without accounts, then a trial with friends. Accounts and cloud storage follow only if that trial supports them ([D27 and D28](DECISIONS.md#backup-and-early-release)).

**More than one assistant.** Sessions with different assistants share this folder. Work in one at a time and update this file before switching. Keep personal information out of public files.

## Open questions

| Question | Who decides |
| --- | --- |
| Is the **⋯** menu understood without an explanation? | Creator, by trying it |
| Would a personal value per card help, as in "this one is worth 3"? See the [idea](PRODUCT.md#proposed-next-features). | Creator |
| Do the TheSportsDB terms allow the public release? | Supervising adult |

## Repository setup

- On 2026-12-25, the maintainer supplied the public GitHub remote and reserved the first push for manual execution. Its `main` already contains an Apache License. The remote uses SHA-256 object IDs and the original local checkout uses SHA-1, so a fetch between them fails.
- The adjacent `cromazo-github` checkout uses the remote's object format. Its `feature/local-prototype` branch starts from `origin/main` and carries the two project commits with new IDs and locally verified SSH signatures. Both project trees matched the originals byte for byte, and the original checkout and its commit IDs were retained. Git uses the Homebrew executable, and the separate Apple Command Line Tools are selected.
- The new checkout has a repository-local neutral Git identity. Keep it until the maintainer supplies a GitHub no-reply address. The first manual push is visible on GitHub.
- The first push of `feature/local-prototype` reached `dd4bb7c`. PR #1 targets `main`. The workflow uses `actions/checkout@v7` to support the remote's object format. On 2026-12-26 the maintainer authorized [main protection](ARCHITECTURE.md#confirmed-quality-and-repository-requirements). All contributors including admins must use an up-to-date PR with a successful GitHub Actions `ci` check. Zero approvals are required. Force pushes and branch deletion are blocked.

## Completed

- [D40](DECISIONS.md#visible-collection-and-cloud-continuity) keeps the native collection picker in a sticky bar with the full title, season, color and **Elegir**. The brand row scrolls away. No storage or catalog changes.

- PR #2 on `feature/pack-and-patio` now shares a [MegaCracks dropdown](DECISIONS.md#shared-megacracks-section) across the album, setup, new pack grid, trade and patio. Try **Autógrafos** across screens on an iPhone. The full pack remains in review after changing sections.

- PR #2 follow-up on `feature/pack-and-patio` ([D38](DECISIONS.md#team-entry-and-checklist-sections)). Try Liga Este → **Por equipo** with RMA 1 and BAR 1. Repeat in **Modo patio**. Check MegaCracks → **Cuadrícula** with a base card, parallel and autograph. No migration or goal changes.

- [D35](DECISIONS.md#pack-lists-and-patio-handover) adds space-separated pack entry and guides patio users through **Puedo dar** before review. Try both on a phone, including a profile with no spares.

- Prepared the [static export](ARCHITECTURE.md#static-release) with shared deployment headers and a local server. [D34](DECISIONS.md#release-and-season-priorities) records the current-season backlog. D36 and D37 add local alias and icon management and both full 2026–27 checklists.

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
- The app now reopens on the last profile, and profiles have a [stable ID](ARCHITECTURE.md#profile-identity) separate from their name.
- Implemented [D29 and D30](DECISIONS.md#real-fixtures-and-a-simpler-home). **Partidos** loads the real next matchday in the LaLiga album. **Más opciones** holds album setup, backup and their undo.
- Implemented [D31 and D32](DECISIONS.md#patio-mode-and-gifts). **Cambiar → Modo patio** answers each number a friend reads aloud and collects the missing cards. Trades accept one empty side as a confirmed gift.

## Limits and open decisions

- Backup, fixtures, patio mode and gifts have not been tried on a physical iPhone. iPhone browsers cannot vibrate, and the camera needed for QR scanning requires HTTPS.
- Follow the [phone trial](IMPLEMENTATION_PLAN.md#next-trial). Check the season album against physical cards, especially the [reconciled variants](CATALOG.md#reconciliation-notes). The original seven-card iPhone persistence check passed. The updated season still needs on-device confirmation.
- The import uses reviewed JSON. The source lists were available as extracted text. No original PDFs or artwork are bundled. Extra promotions remain out of scope. See [coverage](CATALOG.md#coverage-and-sources).
- Fixtures depend on a free third-party service whose publishing terms are unreviewed. Local data has no automatic backup. Export it by hand. Closing the tab can discard unconfirmed drafts. Discuss privacy and services before starting phase 6.
- Local tooling used Node 26.4.0 and npm 11.17.0. The installed binary lacks the LTS flag. Shell DNS access was unavailable. The [pinned LTS toolchain](ARCHITECTURE.md#phase-2-foundation) was verified in Linux CI. The first lockfile was resolved using cached npm package metadata and archives. npm reports a deprecation warning for ESLint 9.
- Some assistant sandboxes cannot listen on localhost or launch Chromium. The full suite does run from an unrestricted shell on this Mac, in under a minute with `--workers=3`. GitHub reported both verify and ci successful on PR #1 at `59f576a`. The required check passed and GitHub reported the PR mergeable after protection was enabled.

## Validation

- **2026-12-28, D40.** On local Node 26.4.0, lint, strict types, 83 unit tests, production build, portable preview and all 45 Playwright cases passed. Inspected mobile Chromium at widths 320, 375 and 390 and the short trade layout. CI uses the Node version from .nvmrc. A physical phone and an actual Codex Cloud checkout are pending.

- **2026-12-27, D39.** Lint, strict types, 83 unit tests, production build, portable preview and all 44 Playwright cases passed locally after wiring the isolated 500-card fixture to the shared selector. Inspected the mobile pack grid. Confirmed 40 autograph slots across views and retention of drafts and trade selections. Physical iPhone checks remain pending.

- **2026-12-27, D38.** All 83 unit and 43 browser cases passed locally, along with lint, strict types, static export and portable preview. Checked team switching, pending BIS numbers, mixed lists, reload, separate team verdicts and preserving a pack across MegaCracks sections. Inspected Chromium at mobile widths. Physical iPhone and printed reference checks are pending.

- **2026-12-27, friend trial branch.** Lint, types, 81 unit tests, static build and portable preview passed. Inspected the mobile alias dialog and parallel counts. Tightened browser selectors for the profile picker and cancellation inside a dialog. Check the PR for the final browser run. Physical device and publisher checks remain open.

- **2026-12-26, static export.** On local Node 26.4.0, lint, strict types, 76 unit tests, production export, portable preview and all 38 Playwright tests passed with three workers. Verified exported asset delivery, restricted file access, response headers, fixture requests with a simulated provider and mobile layouts. Hosted HTTPS, rollback and physical iPhone checks are pending.

- **2026-12-25, draft recovery.** Lint, strict types, 76 unit tests, production build, portable preview and 37 Playwright cases passed in a local copy based on the SHA-256 branch. Inspected the restored patio list in mobile Chromium. The first run used an outdated button name in the new test. Fixed the singular label and assertion, then reran the full browser suite. Physical iPhone checks are pending.

- **2026-12-24, backup, profiles, fixtures, menu, patio mode and gifts.** Lint, strict types, 73 unit tests, production build, portable preview and all 36 Playwright cases passed on the development Mac. A separate check through the phone server loaded ten real matches for round 18. Automated tests use a simulated service. The share sheet, file saving and copying on a physical iPhone remain unverified. Entries below are historical.

- Phase 5 passed lint, strict type checks, all 46 Vitest cases, the production build, portable preview and catalog validation. In an isolated copy, a reordered v3 import succeeded and ID remapping and version reuse were rejected. The local Node binary prints a module-type warning when loading the TypeScript adapter directly.
- Checked 569/570 with all stadiums and extras, the final Plus card, undo and 570/570 without stadiums. Verified the phone handler returns the v2 HTML. In isolated Chrome at 375 and 390 CSS pixels, inspected the counters, found 122 and 122 BIS, saved only the variant and confirmed 522 as Pedri in pack review. Reloading the temporary 478 target in v2 retained that saved variant and showed 1 of 570.
- The updated Playwright suite lists 28 cases. The sandbox blocked the server on port 3198 before test execution (EPERM). The previous 26 cases passed in a regular Mac Terminal before the phone and catalog changes. Device keyboard, screen reader, future schema upgrades, cloud accounts and delivery remain unverified.

- D26 passed lint, strict type checks, 46 unit tests, production build and portable preview. Chrome at 390 CSS pixels confirmed modal focus, cancel, batch reversal and opening a club from fixtures. The focused Playwright rerun was blocked before execution by EPERM when starting the local server.
