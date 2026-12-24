# Current work plan

## Phase 5 catalog validation

The [foundation](ARCHITECTURE.md#phase-2-foundation), [repository contract](ARCHITECTURE.md#local-repository-contract) and [isolation example](ARCHITECTURE.md#isolation-example) define the technical plan. The Technical Architect approved [IndexedDB](DECISIONS.md#p1-local-persistence). The [local prototype](../README.md) includes number lookup, profiles, album, packs and manual trades. See [progress](PROGRESS.md) for what has actually run.

## Verification matrix

Use this matrix to track coverage against the [product scenarios](PRODUCT.md#acceptance-scenarios). Vitest covers pure logic and adapter contracts. Playwright exercises the running local app and real browser storage.

| Case | Domain and integration tests | Mobile journey |
| --- | --- | --- |
| AC1 | Reject negative, fractional and nonfinite counts. Verify 0, 1 and 3, direct edits and undo. | Adjust counts, correct to zero in the album and check labels. |
| AC2 | Preview repeated codes in order. Persist one batch and its inverse. Retry with the same ID after a simulated lost receipt. | Enter 474, 473, 474 over one 473. Double tap, reload, verify two of each and undo both changes. |
| AC3 | Normalize BIS. Resolve distinct IDs, include synthetic 200 and exclude 201. Test both sort directions. | Search 7, select 7 BIS explicitly, retain query and check that 7 stays unchanged. |
| AC4 | Aggregate all outgoing entries before testing the last-copy rule. Roll back both sides if invalid. | Give one of two 473s for 477. Repeat from the original setup with two outgoing copies and verify no changes. |
| AC5 | Check overlapping codes across collections. Distinguish an unknown card from zero owned. | Switch collection, correct an unknown code and verify the original album is unchanged. |
| AC6 | Reorder catalog by stable IDs and retain goals. Test schema migration separately. | Reopen after a version change. Defer cross-family read and write denial to phase 7. |
| AC7 | Isolate profile, collection, operation IDs and undo. Simulate switching during a draft. | Edit the same collection in two profiles, restart the browser with the same data directory and undo in one profile. |
| AC8 | Check 0, 1, 2, 3 gives six physical cards, three extras, two duplicate types and 75% completion. | Check labeled denominator and unchanged progress after adding a duplicate. |
| AC9 | Combine name, team, category, series and special filters. Include single copies and duplicates in Tengo. | Enter a name, filter and clear filters without changing quantities. |
| AC10 | Recompute preview after correction. Verify cancelled trades and packs do not write. | Cancel a multi-card trade, correct repeated pack entries and verify progress before saving. |
| AC11 | Match unique teams by partial, accent-insensitive name. | Choose a team directly, check the four filters and both owned status labels, then clear the team. |
| AC12 | Protect the last copy, reject conflicting sides and remove zero entries. | Edit a partial draft, resume search twice, visit the album, then confirm only the final selection. Switch profiles to check isolation. |
| AC13 | Preserve variants, sort by number, count 117 distinct synthetic cards and undo the batch. | Mark a grid, enter extras, return to both steps, visit Cambiar, review and save. Reload and check isolation. Open the modal, cancel with Escape and the button, then confirm and verify the batch reverts. |
| AC14 | Validate absolute counts and reject unsafe totals, partial writes and conflicting undo. | Check locked slots, prefilled counts, invalid input, cancellation, stale review after a pack and collection switching. |
| AC15 | Merge concurrent star choices and isolate favorites from inventory and other scopes. | Pin two teams without hiding matches, reload, remove one and switch profile. |
| AC16 | Check calendar arithmetic across year and daylight saving boundaries. | Test both team links and every filter, incomplete sample coverage and a clock-driven Monday rollover. |
| AC17 | Simulate 60 taps, group copies by stable ID, verify totals and reverse the entire batch. | Tap both variants, remove the last tap, edit groups, return to the grid, save, reload and undo. |
| AC18 | Check pending number and text corrections, including variant index changes. | Switch between modes and sections, reject unknown entries, cancel and switch profile. |
| AC19 | Partition 500 synthetic cards once each in catalog order. Check variants and unassigned cards. | Compare team subtotals with the whole batch, filter, review and resume. Exercise the first and last cards in an isolated 500-card mobile grid. |
| AC20 | Reconcile [the source counts](CATALOG.md), validate every code and reject duplicates, gaps and malformed rows. Check 569, 570 and undo. | Try 122 and 122 BIS, check optional 1 BIS, inspect the progress strip and review a pack with 522. |
| AC21 | Validate stable identities, isolate the sample and test the provisional v1 goal upgrade. | Save 7 BIS, reload, switch to the seven-card sample and return to check both counts. |
| AC22 | Round-trip a full album, reject malformed or foreign backups, replace without adding and undo. | Download a file, reject a bad one, cancel, restore from text into another profile, reload and undo. |

Also inject an aborted write and a failed upgrade. Verify recovery without data loss. Race two tabs on the same revision and verify no silent overwrite. Test identical retries and conflicting payloads for one ID. Exercise both commas and newlines and a stale undo. Run the [mobile checks](DESIGN.md#interaction-checks) at 375 px and 390 × 844. Verify the software keyboard and screen reader manually on a device.

## Next work

Follow [D27 and D28](DECISIONS.md#backup-and-early-release). Backup is implemented. In order:

1. Make the first commit once the supervising adult authorizes it.
2. Try export and import on the iPhone, including a restore after changing origin.
3. Remember the last profile. A reload currently returns to **Azul** (`components/Cromazo.tsx`), so edits can land in the wrong album. Give profiles a stable ID separate from the name.
4. Keep pack and trade drafts across a reload.
5. Prepare the release without accounts. A trial build with `output: "export"` in `next.config.ts` succeeded on 2026-12-23. It is not enabled in the project.
6. Lower priority. Prune operation receipts, which hold a full album copy per edit (about 10 KB for a nearly full album). The UI creates a new operation ID per attempt, so it never reuses them. Move series and transfer rules from `adapters/laliga.ts` into the catalog data.

## Next trial

1. On the [phone preview](../README.md#try-on-an-iphone), confirm **Inicial + Plus** and 570. Try the team icons and confirm undo on a test setup. Compare a team with a physical page, including variants. Record corrections with sources in [CATALOG](CATALOG.md).
2. Try **Añadir mi colección**, **Abrir sobre → Cuadrícula** and an editable trade with the larger list. Confirm the software keyboard, screen reader and one-handed reach. Run the Playwright suite on a host that permits Chromium and a local listener.
3. Review catalog discrepancies, exclusions and feedback before closing phase 5. No service setup or deployment is authorized.
