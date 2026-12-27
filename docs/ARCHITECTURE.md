# Cromazo architecture

The local prototype implements the boundaries below. Implementation status is tracked in [PROGRESS](PROGRESS.md). [DECISIONS](DECISIONS.md) distinguishes accepted constraints from proposed choices.

## Confirmed prototype constraints

Use Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui where appropriate and npm with a committed lockfile. Pin one compatible Node.js LTS version for local development and CI. Select the exact versions when bootstrapping. The demo must function with device-local data, without accounts, credentials or external services. Prefer maintained libraries and minimal dependencies. Avoid a separate backend service unless a clear need is reviewed.

| Boundary | Responsibility |
| --- | --- |
| Mobile UI | Render Spanish screens, handle keyboard input, expose accessible controls and keep Cambiar available. |
| Pure domain | Resolve codes, order and filter cards, compute inventory and progress, preview packs and validate complete operations. Domain logic must run in tests without Next.js, browser storage or a network. |
| Repository boundary | Read catalogs separately from inventories. Load and apply operations scoped to a profile and collection. Keep the storage engine and authentication providers outside the domain. |
| Versioned local adapter | Load and persist collection state across reloads. Preserve stable card identity, independent inventories and enough information to undo the last pack after a reload. |

### Phase 2 foundation

Target [Node 26.12.0 LTS with its bundled npm 11.20.0](https://nodejs.org/en/download/archive/v26.12.0). It meets the [Next.js minimum](https://nextjs.org/docs/app/getting-started/installation). Local setup and CI use the pin in `.nvmrc`. The initial offline lockfile was generated using the locally available runtime. See [actual environment](PROGRESS.md#limits-and-open-decisions) for availability.

The prototype uses one Next.js project.

- `app/` owns routes and layouts. Render the shell and approved [mark](DESIGN.md#logo-assets) without accessing browser storage. A client boundary loads the selected album and binds actions. Distinguish loading or failed storage from a genuinely empty album.
- `components/` holds screens and controls. The session in `components/Cromazo.tsx` coordinates commands through the inventory interface in `application/repository.ts`. Catalogs are currently read-only arrays.
- `domain/` owns pure calculations and validation. `adapters/` implements the interfaces with bundled catalogs and a local inventory store. Keep framework imports, storage handles and UI state out of the domain. Add server infrastructure in its own phase.

### Data distinctions

- An **edition** identifies a product, season and market. A new season gets its own catalog. A **catalog version** revises the list for an edition. A **storage schema version** describes how the adapter encodes state. These versions can change independently.
- A **card** has a stable ID, a printed code stored as text, a numeric component when available, a catalog sort key and a variant. Include name, team, category, series, special status and authorized image references as applicable. Preserve nonnumeric identifiers as text. Codes can recur across collections. For example, 7 and 7 BIS share a numeric component and have separate IDs.
- A **goal** selects the cards that count toward completion. Keep it independent of variant, series and special status. The real edition uses [D25](DECISIONS.md#season-completion). The two test collections have separate denominators.
- A **profile** can manage many collections. Store catalog definitions once, independently of profiles. Scope each **inventory** quantity to a profile, collection and stable card ID. Scope operations and undo history the same way. Local profile selection provides logical separation without authentication. Preserve quantities by stable ID across catalog revisions.

### Invariants at the domain boundary

1. A quantity `q` is a nonnegative integer. A card contributes one to distinct progress if owned and included in the goal. Available extras equal `max(q - 1, 0)`.
2. Normalize printed-code input without discarding variant information. Use numeric components for inclusive limits and catalog order for sorting. An ambiguous match requires an explicit choice.
3. Preview each pack entry against current inventory plus earlier entries in the same pack. A preview has no persistent effects. A double confirmation must have the effect of one save. Undo restores the whole batch.
4. Validate total outgoing quantities per card before applying a trade. Reject the entire exchange if it would spend a protected copy. Only album corrections can remove the last copy.
5. Setup drafts store extra counts as text by stable ID. A marked slot with zero extras means one copy. Only changed positive totals enter the setup command. Validate the entire batch, commit with the reviewed revision and keep one undo record. The existing scoped transaction requires no schema upgrade.

See [AC1–AC21](PRODUCT.md#acceptance-scenarios) for test examples.

## Pack drafts

The versioned session storage adapter keys drafts by profile ID and catalog ID within a tab. Load after the album, cap outgoing copies at current extras and keep only missing patio cards outside the incoming selection. Recheck variant choices and remove unknown codes on catalog upgrades. Preserve unresolved text in the same catalog version for correction. Restore selections with a fresh review. A pending operation ID lets the adapter recognize a completed save from the album undo record after an interrupted confirmation. If storage is blocked, editing continues in memory.

Setup and the pack grid share catalog-order team grouping. The pack team filter affects only the displayed buttons. All entries contribute to the preview and commit. Both entry modes share one draft scoped to the current profile and catalog. Grid taps include an explicit card ID to disambiguate printed codes. Removing a position shifts the remaining choices with their codes. Text edits retain choices on the unchanged prefix. Derive grouped counts from the ordered preview. Submit one existing pack command for all resolved entries, preserving atomic save and undo.

Liga Este normalizes a club line to one qualified code per slot (for example `RMA:7 BIS`). Match only team slots carrying that club code. Preserve explicit card IDs on taps. Flush a pending list under its previous club before switching. Club context is optional so existing drafts can still be resolved. MegaCracks sections filter the visible slots independently of inventory, goal and draft.

## Weekly schedule trial

This applies only to the two test collections. The local fixture adapter builds fictional pairings for the current Monday. Use device-local calendar dates and refresh at the next Monday boundary, on page restore and on visibility changes. The sample matches by team label.

The IndexedDB adapter stores a favorite list under the separate three-part key `[profile, catalogId, "favorite-teams-v1"]` in the existing albums store. Update membership in a read/write transaction. Inventory keys have two parts. Stars leave inventory revisions, undo history and draft reviews untouched.

## Live fixtures

`adapters/live-fixtures.ts` asks TheSportsDB for the next LaLiga match, then for that match's whole round. If the next match is a leftover from an older round, it searches for the regular round and keeps the leftover in the list. It validates every field, reads kickoffs as UTC and maps provider names to catalog teams. Clubs without cards keep their name and show an explanation.

The last good matchday is stored in `localStorage` under `cromazo.matchday-v1`, shared by all profiles. `domain/fixtures.ts` refreshes it after four hours, or after 15 minutes once the last match has ended. The check runs on opening **Partidos**, on returning to the app and on reconnecting. A failure shows the saved data with a notice, never fictional fixtures. When a whole round shares one kickoff, the time is shown as unconfirmed.

Requests carry no profile or collection data, but the service sees the device IP address. The phone server allows this host in `connect-src`. Keep the same restriction in the public release.

## Patio mode

`domain/patio.ts` holds a draft with the last answer and the IDs of missing cards heard so far. It never writes to the album. Only the wanted list survives reload. Open patio mode to resume with a fresh input and verdict. Passing the list to the trade adds one received copy per card through the usual basket rules. `components/Patio.tsx` calls `navigator.vibrate` only if available.

## Local repository contract

The [approved local adapter](DECISIONS.md#p1-local-persistence) uses IndexedDB. Store one album snapshot per profile and collection and a separate receipt per operation. Keep catalog definitions bundled and immutable. The local adapter creates schema v1 in the browser database `cromazo`. Stores `albums` and `operations` use array keys. Receipts store the command signature and the resulting album. This is appropriate for the sample. Define retention and upgrade rules before scaling up.

| Boundary | Inputs and behavior |
| --- | --- |
| Read catalog | Read the bundled version for the selected edition and search its array by ID, printed code or numeric component. A numeric search may return several candidates. |
| Load album | Require a scope `(profileId, collectionId)`. Return its goal, catalog version, revision, quantities by card ID and eligible undo records. Missing entries mean zero for known cards only. |
| Preview | Resolve printed codes against that catalog. Bind review to the current scope and revision. Restore tab drafts only after loading the album. A switch of profile or collection must never redirect pending work to the new album. |
| Commit | Pass scope, operation ID, expected revision and resolved command. Use the same ID on double tap or retry. Return a committed receipt, a conflict, a validation error or a storage failure. |
| Undo | Submit a new scoped command referencing the target operation. Apply the inverse once, mark the target undone and preserve unrelated changes. Reject unsafe reversals rather than overwriting later edits. |

Start one IndexedDB read/write transaction covering the albums and operations stores. Check the scoped operation ID first. Return the original receipt for the same payload and reject reuse with different content. For a new operation, recheck revision and catalog, apply the pure rules to current quantities, then commit changes, undo data, receipt and revision together. Acknowledge success on transaction completion. Keep all user interaction outside the transaction. On conflict, refresh and repeat the review. On failure, retain the previous state and offer retry. Never reset data silently on a failed storage upgrade.

Keep schema upgrades separate from catalog revisions. A catalog change that keeps the same IDs can reorder cards or change labels without rewriting quantities or undo targets. Preserve the selected goal and flag unmapped IDs for review.

### Profile identity

A profile has a permanent `id`, used in IndexedDB keys, and a display `name` and an icon (`domain/profiles.ts`). The first IDs remain `Azul` and `Verde` so existing albums need no migration. Never change an ID to rename a profile. `localStorage` key `cromazo.profile` holds the last chosen ID. It is read once per page load so other open tabs keep their profile. Unknown IDs fall back to the first profile. IndexedDB stores the list under the string key `profiles-v1` in albums. Deletion removes the profile and its array-keyed albums, favorites and operations atomically. Writes validate membership to prevent stale tabs from recreating deleted albums.

### Backup format

`domain/backup.ts` writes one JSON object per album with `app` (`cromazo`), `format` (1), `collection` (catalog ID), `version` (catalog version) and `quantities` (positive counts by stable card ID). It excludes the profile name, goal, favorites and undo history. Raise `format` for incompatible changes and keep reading older ones.

Reading validates everything before showing a review. It rejects another collection, unknown card IDs, invalid counts, empty backups and text over 200,000 characters. The catalog version is informational because stable IDs decide compatibility. The `import` command replaces the whole album in the existing transaction and keeps its own undo record. `components/Backup.tsx` uses the share sheet when available, otherwise a download, with copyable text as a fallback for the HTTP phone preview.

### Isolation example

Synthetic design fixture for AC3, AC5, AC6 and AC7. Album X has stable IDs `x7` and `x7b` for 7 and 7 BIS. Album Y uses `y7` for another 7. A and B are local profiles. Each pair below lists the quantities of 7 and 7 BIS in that order.

| Action | A / X | B / X | A / Y (7) | B / Y (7) |
| --- | --- | --- | --- | --- |
| Initial | 1, 0 | 0, 2 | 3 | 0 |
| A adds 7 BIS in X | 1, 1 | 0, 2 | 3 | 0 |
| B adds 7 in X | 1, 1 | 1, 2 | 3 | 0 |
| Reorder X in v2 and reopen | 1, 1 | 1, 2 | 3 | 0 |
| A undoes the addition in X | 1, 0 | 1, 2 | 3 | 0 |

The final undo targets `x7b` in A / X even though B saved more recently. A lookup for 7 BIS in Y must report an unknown code in this sample.

## Confirmed quality and repository requirements

- Treat all committed files as public. Use synthetic fixtures, a .gitignore and a placeholder-only .env.example. Exclude family data, email addresses, credentials, production exports, unlicensed content and Panini source PDFs.
- Prefer free-tier-compatible configurations. Run GitHub Actions on Linux for every pull request and push to main with read-only permissions. Use the pinned Node version, npm ci, lint, type checking, Vitest, integration tests, build and mobile Playwright. Expose no secrets to external contributions.
- The final job named `ci` must fail when a required check fails. After the first result, protect main with required pull requests and `ci`. Avoid a mandatory second reviewer for a solo maintainer.
- Document install, run, test and limitations in README.md with the prototype. Report actual results, skipped checks and manual testing separately.

## Static release

Next.js exports the application to `out/`. The local server and Playwright use the output directory and headers in [vercel.json](../vercel.json). The [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json) selects a static build with `npm ci` and `npm run build`. Only the exported files are public. The document allows the inline bootstrap and local scripts and styles used by Next.js. The sole external connection is the fixture provider. Review its [API terms](https://www.thesportsdb.com/docs_api_guide.php) before release.

1. Require green CI, authorization for the Vercel project and explicit approval for deployment. Use Node 26.x, the repository root and the static output settings. Check the build log and deployed commit.
2. On the HTTPS preview use synthetic data. Check the headers on the page and scripts, open **Cambiar**, save a pack, reload, undo and exercise [backup recovery](../README.md#back-up-a-collection). Check the phone keyboard and fixture requests. Verify that private files return 404.
3. Before moving a collection, export it at the old address. Each origin has independent storage. After approval, release the tested main revision and restore on the final address. Compare totals before retiring the old shortcut.
4. Record the known-good deployment before each update. On failure, point production back to that deployment and check the same URL again. On a first release with no predecessor, withdraw the failing deployment. A code rollback cannot restore device data. Keep the backup and verify storage compatibility before restoring an album.

## Confirmed direction for later phases

[D28](DECISIONS.md#backup-and-early-release) makes accounts and cloud persistence conditional on the trial with friends, and [P4](DECISIONS.md#p4-accounts-if-the-trial-justifies-them) proposes changes to the design below. These are future requirements. Provisioning, paid services and deployments require their own authorization.

### Catalog pipeline

The [reviewed import](CATALOG.md) normalizes factual rows into a versioned catalog at load time. The CLI and UI use the same edition adapter. The season key `laliga-es-2526` starts with an empty inventory. The original `liga` key, favorites, receipts, sample goal and test quantities remain independent. Session storage remembers only the tab's catalog choice. Quantities remain in IndexedDB.

D25 upgrades the exact provisional v1 initial-only target to the 570-card goal on load. The change increments the revision and preserves all quantities and undo records. Other targets follow the existing preservation rule. Future publications require review.

### Private family accounts

Use Auth0 Universal Login and logout for responsible adults in phase 6. Identify a person by issuer and subject. Next.js validates sessions and checks family membership on the server for every request. Use aliases for profiles within a family. Exclude public profiles, chat and geolocation.

Store families, members, profiles, catalogs, cards, goals, inventories and operations in Supabase PostgreSQL via Drizzle ORM in phase 7. Use a least-privilege database role, SQL constraints, a unique quantity per profile and card, and transactional, idempotent writes. Require review and confirmation before importing demo data. Support export and deletion.

### Verification and releases

Run migrations from scratch in ephemeral Postgres with synthetic identities. Test family isolation for reads and writes, concurrency, retries and rollback. Validate real login separately in a test environment. Use Vercel previews without real data and release from main only after CI passes and deployment is authorized. Document backup restoration and deployment rollback.

### Installation and offline use

The [phase 4 phone trial](../README.md#try-on-an-iphone) serves a static preview with a Home Screen icon over a trusted LAN. The server binds to one private IPv4 address and only serves the snapshot and icons. Inventory stays in browser IndexedDB. For HTTP contexts without `crypto.randomUUID`, local operation IDs use 16 random bytes from `crypto.getRandomValues` for write deduplication.

Phase 9 adds Progressive Web App (PWA) installation and home screen icons. Review cache boundaries, profile changes, offline writes, synchronization conflicts, updates and recovery before implementation. Device-local persistence alone does not establish offline availability.
