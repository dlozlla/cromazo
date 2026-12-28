# Decision log

**Confirmed** records a direction approved by the responsible role. **Proposed** records a recommendation awaiting a decision. **Superseded** preserves an earlier choice and links to its replacement. A confirmed direction can still be pending implementation. See [PROGRESS](PROGRESS.md) for delivery status.

The initial baseline was captured on 2026-12-20. Later entries include their own dates. For future decisions include the decision date, status, source, rationale, trade-offs and relevant links.

## Confirmed

| ID | Choice and source | Rationale and consequences |
| --- | --- | --- |
| D2 | Prioritize one-handed Spanish number lookup and always-visible Cambiar. Source — original AGENTS.md. | Collectors need to know immediately what they can trade. Protect the last copy in a trade and allow correction in Mi álbum. |
| D3 | Start with a device-local family demo, a clearly labeled partial sample and a separate test collection. Source — original AGENTS.md. | Validate the core flows without accounts or services. Label the denominator and local save behavior. No cross-device synchronization is promised for demo inventories. |
| D4 | Use Next.js, strict TypeScript, npm with lockfile, a pinned Node LTS, pure domain logic and a versioned local adapter. Source — original AGENTS.md. | Keep inventory rules independently testable and isolate persistence choices. See the [toolchain target](ARCHITECTURE.md#phase-2-foundation) and D16 for the local storage choice. |
| D5 | Preserve stable card IDs, separate variants, versions and goals, and keep each season's catalog separate. Source — original AGENTS.md. | Revisions must preserve quantities and existing goals. Printed numbers alone cannot identify a card or determine the denominator. |
| D6 | Use a public-safe GitHub workflow with required PRs and a final ci check after the first result. Source — original AGENTS.md. | Keep contributions testable without secrets and permit solo maintenance. Publication and deployment require explicit instructions. |
| D7 | Later phases cover reviewed catalogs, private family accounts using Auth0 and Supabase Postgres, and controlled Vercel releases. Source — original AGENTS.md. | Keep family data private and out of the trial infrastructure. The [future architecture](ARCHITECTURE.md#confirmed-direction-for-later-phases) defines the controls. No services have been authorized for purchase or provisioned as part of this work. |
| D8 | Cromazo is the final name. The Product Owner and Creative Director owns product and creative choices. The supervising Technical Architect owns engineering, security, cost and release approvals. Source — phase 0 handover, supersedes D1. | The original creator makes visible decisions and learns through testing. Codex handles routine execution. Use roles publicly and keep personal information private. |
| D9 | (Order of phases 6–9 superseded by D28.) Follow [phases 0–10](ROADMAP.md) in order, starting with the original drawing before technical work. Source — phase 0 handover, supersedes P2. | Preserve creative ownership. The early number lookup idea remains a proposed increment within phase 3. PWA installation and offline behavior are planned for phase 9. |
| D10 | Add independent local collector profiles to D3, with shared catalog definitions and separate inventories. Source — phase 0 handover. | Validate multi-collector use before accounts. Test profile isolation separately from collection isolation. |
| D11 | Extend D4 and D7 with App Router, React, Tailwind CSS, optional shadcn/ui components and Drizzle ORM for cloud persistence. Source — phase 0 handover. | Keep one application and replaceable storage. Defer external integrations until their phases. |
| D12 | Treat the earlier 478 total and sample details as unverified. Source — phase 0 handover. | A labeled sample allows early testing without claiming a complete catalog. Verify official sources in phase 5. |

## Creative decision

**D13 · Confirmed · 2026-12-21 · Product Owner and Creative Director.** Preserve all six interior illustrations in the logo. They are the part of the drawing the creator most wants to recognize. Explore new C shapes and colors instead of removing drawings to simplify the mark. See D14 for the selected direction.

**D14 · Approved · 2026-12-21 · Product Owner and Creative Director.** The creator selected [option B](DESIGN.md#approved-direction), the angular blue C with turquoise accents, after comparing it with A, the rounded red-orange pencil version. It keeps all six drawings under D13. The choice applies to the symbol. Screen colors, typography, navigation and trade matching remain open.

**D15 · Approved · 2026-12-21 · Product Owner and Creative Director.** The creator reviewed and approved the revised dark logo. Let the background show between the six drawings and preserve their white details. The creator prefers this continuous dark background even if some details lose contrast.

## Technical decisions

### P1 Local persistence

**D16 · Approved · 2026-12-21 · Technical Architect.** Use IndexedDB for the local prototype. This resolves the proposal made on 2026-12-20.

**Phase 2 review · 2026-12-21.** Both choices must satisfy the [repository contract](ARCHITECTURE.md#local-repository-contract). Both store data in a single browser origin and can lose it if site data is cleared. Neither provides account security or cross-device backup.

| Choice | Save and retry | Cost and recovery |
| --- | --- | --- |
| IndexedDB (recommended) | Use one [read/write transaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction) for the scoped album and operation receipts. Read the current revision and check retries inside that transaction. | Asynchronous adapter, schema upgrades and blocked connections need tests. Abort the transaction on error. |
| Versioned localStorage snapshot | One serialized write per album can include its receipt and undo data. Concurrent read-modify-write cycles still need separate coordination across tabs. | Simpler for the sample. Writes synchronously rewrite the snapshot, including history. Migrate a validated copy and handle quota failures before reporting success. |

The team chose IndexedDB because the same transaction can guard the last copy, reject stale reviews and persist the outcome. The browser-specific code stays in the adapter.

## First trial feedback

**D17 · Requested · 2026-12-21 · Product review.** Make team lookup directly accessible and support repeated editing of a single trade before confirmation. Opening advanced filters slowed down team checks. A read-only summary forced collectors to cancel and start again when a friend offered another card. The [prototype controls](DESIGN.md#prototype-navigation-and-components) are ready for a second trial. Final wording and placement remain open.

## Initial duplicate entry

**D18 · Approved · 2026-12-21 · Product Owner.** Choose option B for the sorted stack. Select a card number and enter the count of extra copies together. This lets a collector count a group once and avoids tapping once per extra (option A). The album copy is separate. This choice applies only to initial duplicate entry.

**D19 · Approved for trial · 2026-12-21 · Product Owner.** Build [two-step setup](PRODUCT.md#starting-with-an-existing-collection) with a review before saving. This follows the physical album and the separately sorted stack. Typing a long pack list requires transcribing every copy. Camera recognition remains a future option. This resolves the pending setup flow from D18.

## Weekly fixtures

**D20 · Confirmed · 2026-12-22 · Product Owner and supervising adult.** Keep the entire current week's schedule visible in **Partidos** and highlight multiple favorite teams with direct links to their collection status. A favorites-only view would hide the other fixtures. Refresh the week automatically. [Live data sourcing](PRODUCT.md#weekly-fixtures) still needs technical review.

## Quantity filters

**D21 · Confirmed · 2026-12-22 · Product review.** Keep four filters in the album and the team view opened from **Partidos**. **Tengo** includes both singles and duplicates, with a status per row. **Repes** isolates duplicates. This supersedes the earlier requirement for a separate **Tengo una** filter in AC9 and AC11. Removing the redundant button gives the remaining labels more space. The single-copy status stays visible.

## Multi-pack grid

**D22 · Confirmed · 2026-12-22 · Product review.** Offer **Cuadrícula** beside **Por número** in **Abrir sobre**. Typing dozens of codes is tiring. The existing album grid selects one slot per card, while every pack tap must add another copy. Use the same batch for both entry methods and review before saving. See [multi-pack entry](PRODUCT.md#multi-pack-entry).

## Pack teams

**D23 · Confirmed · 2026-12-22 · Product review.** Group the [pack grid](PRODUCT.md#multi-pack-entry) by team as in album setup. A flat list of 400–500 codes would be hard to scan. Keep D22's one-tap-per-copy behavior. The reviewers liked the resulting team grid and agreed to keep it. A physical phone trial is still pending.

## Album controls

**D24 · Confirmed · 2026-12-23 · Product Owner.** Remove **Alta rápida** from **Mi colección** after the iPhone trial. Renaming it **Marcar los que tengo** would leave a second editing mode to learn. Keep direct + and − controls with undo for individual changes and [D19](#initial-duplicate-entry) for entering a whole album. This supersedes the separate single-copy mode in the prototype.

## Season completion

**D25 · Confirmed · 2026-12-23 · Product Owner.** Reach 100% in LaLiga 2025–26 only after collecting the [478 initial and 92 Plus cards](CATALOG.md). The creator wants Plus to count toward finishing the album. This replaces the temporary choice between 478 and 570. Optional stadiums and repeated copies never fill a missing slot. The original seven-card demo stays separate.

## Batch undo and team icons

**D26 · Confirmed · 2026-12-23 · Product review.** Confirm **Deshacer alta de colección** before restoring the batch. A single tap could reverse an album setup by mistake. Keep direct undo for individual edits.

**Requested in the same review.** Show official team crests. The local preview uses original shields with club abbreviations and colors until a source with reuse permission is available, in line with the [catalog asset rules](CATALOG.md#coverage-and-sources).

## Backup and early release

**D27 · Approved · 2026-12-24 · Technical Architect.** Add export and import before sharing the app. Data is tied to one browser origin, so a new LAN address or the move to a public URL would otherwise strand a collection. Import replaces the album after a review and can be undone. Adding quantities instead would double them on a second import. See the [backup format](ARCHITECTURE.md#backup-format).

**D28 · Approved · 2026-12-24 · Technical Architect.** Release a version without accounts to friends first. Add accounts and cloud storage only if that trial shows they are worthwhile. This supersedes the order of phases 6–9 in D9 and makes the services in D7 conditional. The [roadmap](ROADMAP.md) has the new sequence. Deployment itself still needs explicit authorization.

## Real fixtures and a simpler home

**D29 · Approved · 2026-12-24 · Supervising adult.** Connect **Partidos** in the real album to TheSportsDB, with direct requests from the app. This is the first external service and completes the live data requested in D20. The page shows the next matchday instead of the calendar week, so breaks in the season are not empty. The two test collections keep fictional fixtures. See the [design](ARCHITECTURE.md#live-fixtures) and the [source review](#p6-real-fixtures). Publishing terms must be reviewed before the public release.

**D30 · Requested · 2026-12-24 · Supervising adult.** Keep the album screen simple. **Más opciones** holds occasional actions, namely album setup, backup and their undo. **Añadir mi colección** stays visible only while the album is empty, to help new collectors start.

## Patio mode and gifts

**D31 · Approved · 2026-12-24 · Product review.** Add **Modo patio** to **Cambiar**. A missing card turns the screen green and vibrates the phone where supported. iPhone browsers do not offer vibration, so the color and text must be enough on their own. This implements the first half of the [trade matching idea](PRODUCT.md#proposed-trade-matching).

**D32 · Approved · 2026-12-24 · Product review.** Allow a trade with one empty side as a gift, given or received, after a confirmation. The last copy stays protected. This supersedes the two-sided requirement in AC12.

## Draft recovery

**D33 · 2026-12-25 · Requested in the development plan, implemented by Codex.** Resume pack entries, trade selections and the patio list after reload. This supersedes the reset on reload or album switch in AC18. Use tab-local session storage so two tabs can edit separate drafts for the same album. Closing the tab can end recovery. Inventory still requires an explicit save. See [draft storage](ARCHITECTURE.md#pack-drafts).

## Release and season priorities

**D34 · Requested · 2026-12-26 · Product direction.** Prepare the static release before profile management. Follow with MegaCracks and Liga Este for 2026–27 so collectors can use the current season. Add Adrenalyn XL 2026–27 when published and verified. Keep each edition independent to preserve the existing Adrenalyn XL 2025–26 inventories. This updates the work order in the [plan](IMPLEMENTATION_PLAN.md#next-work). Publication remains subject to D6 and D28.

## Pack lists and patio handover

**D35 · Requested · 2026-12-27 · Product feedback.** Accept spaces alongside commas and line breaks in pasted pack lists for quicker entry. Keep the BIS suffix with its number. After collecting wanted cards in patio mode, guide the collector to their spares before review. The previous direct review suggested a gift too early. Keep direct review when no further spares can be given. Confirmation still controls inventory changes.

### Profiles and full checklists

**D36 · Confirmed · 2026-12-27 · Product Owner.** Use a local alias and a selectable icon for recognition on a shared device. Preserve identifiers through edits. Avoid photos and accounts.

**D37 · Confirmed · 2026-12-27 · Product Owner.** Count every entry in both [2026–27 checklists](CATALOG.md#next-collections), including parallels. A base-only goal would hide these missing cards. Keep D25 for the prior edition.

### Team entry and checklist sections

**D38 · Approved · 2026-12-27 · Product Owner feedback.** Liga Este needs team context because numbers restart in each team. Offer team and number buttons in pack order, a persistent team in patio mode and one named or abbreviated team per pasted line. Keep ambiguous choices explicit. Group MegaCracks by checklist section and show names on special slots. Codes are checklist references pending physical verification. Preserve D37 goals, IDs and previously saved albums.

### Shared MegaCracks section

**D39 · Approved · 2026-12-27 · Product Owner feedback.** Retain a single dropdown across MegaCracks screens. The seven-button trial crowded small screens and the separate grid group menu looked like another section list. Share one selection within the current album session, starting on **Todas las secciones**. Show teams and series as headings in the grids. This refines D38 without changing membership or goals.

### Visible collection and cloud continuity

**D40 · Requested · 2026-12-28 · Product feedback and maintainer.** Make the active collection and switching action easy to find across screens. Use one persistent native selector with a title and edition. Color provides a secondary cue. Let the brand row scroll away to preserve space. Retain the local storage model and the dropdown choice in D39. Document resumption from a clean GitHub checkout in [HANDOFF](../HANDOFF.md). Product authority remains as in D8.

## Proposed

### P4 Accounts, if the trial justifies them

**Discussed · 2026-12-24 · Technical Architect.** Not authorized for implementation. The purposes are moving a collection between devices and learning how sign-in works.

- Keep Auth0. One adult account holds several child profiles, so siblings share it. Children have no Auth0 user and no email is collected from them. Sign-in stays optional.
- Store only the Auth0 `sub`, a profile alias and color, and each album's collection, quantities and revision in Supabase. Keep the adult's email in Auth0.
- Evaluate Auth0 as a Supabase third-party auth provider with row-level security keyed on `sub`. This could keep the site static and drop Drizzle (D11). Compare it with server-side access before choosing.
- Local profiles already have a [stable ID](ARCHITECTURE.md#profile-identity) separate from their name. Map each one to a cloud profile on first upload.
- Before opening accounts to other families, review Spanish and EU rules on minors' data, the privacy notice, processor agreements, EU hosting, export and deletion. Seek specialist advice.

### P5 Product ideas for the creator

**Proposed · 2026-12-24 · Review.** **Modo patio** and gifts were chosen in D31 and D32. The QR idea was liked and awaits the public release. See [the list](PRODUCT.md#proposed-next-features).

### P6 Real fixtures

**Resolved by [D29](#real-fixtures-and-a-simpler-home) · 2026-12-24 · Source review.** TheSportsDB was selected.

- [openfootball](https://github.com/openfootball/football.json) is CC0, needs no key and allows browser requests. Checked on 2026-12-24, its 2026–27 file has all 380 matches, but upcoming ones have no kickoff time and the latest score is from 2026-09-20. A fallback for pairings only.
- [football-data.org](https://www.football-data.org) reportedly covers LaLiga on a free tier of 10 requests per minute and needs an account and key. Terms, kickoff times and update delay are unverified. The key must never reach the browser.
- **Preferred candidate.** [TheSportsDB](https://www.thesportsdb.com/docs_api_guide) offers a public free key and allows direct browser requests. Checked on 2026-12-24, `eventsround.php?id=4335&r=18&s=2026-2027` returned all ten matches with UTC kickoff times, and two of them (Real Madrid–Getafe, Betis–Alavés) matched a published schedule. Rate limits and publishing terms are unconfirmed. Review them before a public release.
- Recommended shape. The app requests the matchday directly, stores the last good copy in the browser with its update time, limits refreshes to a few per day and shows saved data when offline. Never present fictional fixtures as real after a failure. Keep the source behind an adapter so it can be replaced. Allow the host in `connect-src` in `scripts/iphone.mjs`. The service sees the device IP address but receives no collection data.
- Season mismatch. The catalog is 2025–26 and the league is now 2026–27. Girona, Mallorca and Oviedo have cards but no matches. Deportivo, Málaga and Racing have matches but no cards. Map names explicitly to catalog teams and explain missing teams.

### P3 Navigation

**Proposed · 2026-12-20 · Handover** — Compare the [proposed labels](DESIGN.md#prototype-navigation-and-components) with the earlier album and home labels. Let the creator test how quickly they can get to a collection or trade before settling the wording and layout.

## Superseded

- **D1 · 2026-12-20 · Initial setup** assigned product and significant architecture decisions to a single Product Owner. D8 separates these responsibilities. The language and continuity rules remain in [AGENTS.md](../AGENTS.md).
- **P2 · 2026-12-20 · Codex** proposed beginning with technical setup and number lookup for early feedback. D9 puts the drawing and architecture review first while preserving early feedback within the local trial.
