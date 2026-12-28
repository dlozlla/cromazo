# Cromazo product brief

Cromazo helps trading card and sticker collectors manage physical collections quickly and enjoyably. The first users are young football card collectors. An equally important goal is for the original creator to shape the product, try real changes, find bugs and follow the journey from drawing to an installable app. See [progress](PROGRESS.md) for delivery status.

## The playground test

A collector hears “siete” while holding a phone in one hand. They open **Cambiar**, enter 7 and see 7 and 7 BIS separately. They can tell which card is missing and how many copies they can safely give away. They can keep looking up numbers during a trade without losing the selection.

The interface is in Spanish. Keep **Cambiar** visible throughout the app. Show **Demo · Guardado en este dispositivo** in the family prototype. It works without accounts, external services, user names or card images.

## Confirmed local trial requirements

A collector can switch between independent local profiles and manage multiple collections per profile, including different editions and seasons. Two profiles can use the same catalog without sharing quantities or undo history. Use synthetic profiles without personal details. A trading partner needs neither an account nor the app.

These are functional areas. The [navigation labels](DESIGN.md#prototype-navigation-and-components) are still open.

| Area | Required behavior |
| --- | --- |
| **Inicio** | Open the real LaLiga album, the labeled seven-card sample or a fictional test collection. Show distinct goal cards owned against the goal size. Use overlapping numbers to demonstrate isolation. |
| **Mi álbum** | Show large card numbers and names, optionally thumbnails. Search by number or player/card name. Offer Todos, Me faltan, Tengo and Repes. Each owned card shows Tengo una or its extra count. Filter by team, category, series and special status. Mark many cards in succession in the **Añadir mi colección** grid. Support +1, −1 and undo, including correction down to zero. |
| **Cambiar** | Use a numeric keyboard and a BIS button. Show matching variants and their individual states. Keep the query after quantity changes. Filter Me faltan and Puedo dar by inclusive numeric range and sort in either direction. Select multiple cards on both sides, review all quantities and confirm together or cancel without changes. Retain at least one of every card given. |
| **Abrir sobre** | Accept single codes or lists separated by spaces, commas or newlines. Treat 7bis and 7 BIS as equivalent. Resolve ambiguities explicitly and allow correction of unknown codes before saving. Allow repeated cards and corrections. Preview Nuevo or Repe in input order and show the change in completion before confirming. Cancel without writing, confirm only once and undo the last pack as a unit. |

The [first trial feedback](DECISIONS.md#first-trial-feedback) adds direct team lookup and a reusable trade review. A collector can search for a team without opening advanced filters, then switch between quantity views for that team. They can review either side of a trade at any time, edit quantities, remove cards and return to the same search. Only a confirmed two-sided trade changes the album.

Follow the [mobile interaction checks](DESIGN.md#interaction-checks).

**Liga Este.** Enter cards in pack order using team and number buttons or paste one team per line. Switching teams keeps previous choices. Patio mode holds the current team until changed. Plain numbers without team context still require explicit disambiguation.

**MegaCracks.** Album, setup, pack grid, trade and patio share one section selector. Start on **Todas las secciones**. A fresh pack opens in grid mode. Number lists and reviews span all sections. Show all sections again when handing off to **Puedo dar** so spares remain visible. Switch between main cards, Power parallels, BIS updates, special editions, autographs and indexes without losing selections. All six groups contribute to the same album.

**Active album.** The current title and season or sample label stay visible while scrolling. Tap anywhere on the collection bar to switch. Keep the current screen and isolate inventory, drafts and undo by profile and album.

## Counting rules

Quantity is the source of truth. For each nonnegative integer quantity, zero means missing, one means owned once and higher values allow trading all but one copy. Show the difference between these statistics.

- Count distinct owned cards once each and sum quantities for total physical copies.
- Count cards with at least two copies for distinct duplicates. Sum all copies beyond the first of each card for duplicate units.
- Show collection size, the active goal size, missing goal cards and completion. Divide distinct owned goal cards by goal size and multiply by 100. A duplicate never increases completion. Label the partial sample explicitly. Show team or category progress where useful.

## Catalog reference

**2026–27 trial.** MegaCracks and Liga Este count every listed card, including parallels. Pick the team or series when a number repeats. Each album has separate quantities, drafts, undo and backups. Manage local profiles from the profile picker using an alias and icon. Confirm deletion and retain at least one profile.

**Confirmed · [D25](DECISIONS.md#season-completion).** Adrenalyn XL LaLiga 2025–26 starts empty in both profiles. The goal includes the 478 initial cards and all 92 Plus cards, including 48 BIS transfers. The 20 stadium BIS cards are optional. Show 569 of 570 as 99.8% and 570 as 100%. The Spanish UI uses a decimal comma.

**Tengo** includes owned extras. **Me faltan** only lists unowned goal cards. The progress bar and team totals count distinct goal cards. Show optional cards under **Todos** and allow normal quantity edits, packs and trades. Preserve saved goals across later updates unless the collector chooses a change. See [coverage and source review](CATALOG.md).

## Acceptance scenarios

These identifiers link product expectations to the [delivery plan](ROADMAP.md). Use the seven-card sample for seeded quantities and AC11. AC20–21 use the real edition. Family isolation in AC6 is a later check.

| ID | Setup and action | Expected result |
| --- | --- | --- |
| AC1 | Set a card's quantity to 0, 1 and 3. Try a negative or fractional quantity. | Missing, one owned, then one distinct card with two tradeable copies. Reject invalid quantities. |
| AC2 | Start with one 473 and no 474. Enter `474, 473, 474`, confirm twice rapidly, reload and undo. | Preview Nuevo, Repe, Repe. Save once. Reload shows two of each and two extras in total. Undo restores one 473 and no 474. Cancelling a preview leaves inventory unchanged. |
| AC3 | Own one 7 and no 7 BIS. Search 7, then add 7 BIS. Filter up to 200. Include synthetic 200 and 201 for the boundary test. | Both variants appear with separate states and require deliberate selection. Adding 7 BIS leaves 7 unchanged. The range includes both variants and 200, excludes 201 and 473, and works in both sort directions. |
| AC4 | From two 473 and no 477, give one 473 and receive one 477. Repeat from the original setup offering two 473. | The first trade leaves one of each. The second fails in full, including the incoming card. |
| AC5 | Change a quantity in one collection and check the same code in another. Enter an unknown sample code. | Counts remain independent. Report that the code is absent from the sample and allow correction before saving. |
| AC6 | Switch catalog versions while retaining card IDs. Later, attempt to read or change another family's inventory. | Quantities follow stable IDs. Once cloud persistence is added both cross-family operations are denied. |
| AC7 | Change a count in one local profile, switch to another using the same collection, then restart and return. | Each profile retains its own counts and undo history. An undo in one cannot affect another. |
| AC8 | In a four-card goal, set counts to 0, 1, 2 and 3. | Three distinct owned, six physical copies, one missing, two distinct cards with duplicates, three duplicate units and 75% completion. |
| AC9 | Search by card name, apply team and category filters and compare Tengo with Repes. | Tengo includes all owned cards and distinguishes single copies from extras on each row. Repes includes only cards with extras. |
| AC10 | Cancel a multi-card trade. Preview a pack containing the same missing goal card twice, then correct or cancel it. | Cancellation keeps the original inventory. Completion increases in the preview for one distinct card only. Corrections recalculate subsequent entries and progress before saving. |
| AC11 | From a fresh Azul album, use Equipos to search for `alaves` and select D. Alavés. Switch quantity views. | Me faltan shows 7 BIS, Tengo shows 7 (Tengo una) and 479 (1 repe), and Repes shows only 479. Clearing the team restores the current view across teams. |
| AC12 | Give 479, review, return, receive two 474s, remove both in review and add 477 instead. | The search survives each return. The draft protects the last 479. Confirmation changes only 479 and 477, once. With one empty side the button becomes **Es un regalo** ([D32](DECISIONS.md#patio-mode-and-gifts)). |
| AC13 | In empty Verde select 7 and 7 BIS, enter four extras for 7 and return from review. | Retain both selections. Show two album cards, four extras and six physical cards. Saving sets quantities to five and one. Reload and open the undo confirmation. Cancel and check both quantities. Confirm and restore only the batch. |
| AC14 | Open setup with two copies of 479. Enter four extras. | Show one existing extra first, then preview five copies. Reject negative, fractional or empty input. Cancellation preserves the original two. Require a new review if inventory changes after review. |
| AC15 | Pin D. Alavés and Real Madrid, reload, unpin one and switch profile. | Keep every fixture visible. Retain the right favorites for each profile and collection with unchanged inventory. |
| AC16 | Open a favorite and a match opponent. Leave the schedule open across Sunday midnight. | Both routes show the selected team's cards and filters, or explain missing catalog coverage. On Monday show the new week automatically. |
| AC17 | In fresh Azul tap 7, 7 BIS twice and 474 in the grid. Review, remove 474 and add one more 7. | Preview four cards, two new and two extras initially. The edit gives one new and three extras. Keep both 7 variants separate. Save as a single batch and undo together. |
| AC18 | Enter a number, switch to the grid, tap a card, then return to the list. Add an unknown code. | Keep the entries and variant choices. Block review until corrected. Keep each draft in its own profile and collection across navigation and reloads in the same tab. Cancel or save to clear it. |
| AC19 | Add 7 BIS twice, filter to Real Madrid and add 474. Review and return. | Count two for D. Alavés and one for Real Madrid. Review all three, retain the team filter on return and show every selection again under Todos los equipos. |
| AC20 | Own every goal card except 122 BIS, plus stadiums and duplicates. Add 122 BIS, then undo. | Only 122 BIS is missing. Completion moves from 99.8% to 100% and back. No optional cards are needed. |
| AC21 | Start a new season album and save 7 BIS. Switch to the old sample and back. | New profiles start with no cards. Reload retains the edit. The demo still has its own quantities, goal and undo. |
| AC22 | Export an album with two copies of 7. In another profile holding one 1, review the backup, cancel, then import, reload and undo. | Cancel changes nothing. Import leaves two copies of 7 and no 1. Undo restores one 1. Damaged files and other collections are rejected with a reason. |
| AC23 | In **Modo patio** enter a missing card, a duplicate, an unknown number and 122. Visit another section, remove one card and pass the rest to **Recibo**. Offer spares via **Elegir qué doy** or go straight to review if none are available. | Only the missing card turns the screen green. 122 asks which variant. The field clears each time and the list survives the visit. The album is unchanged until the trade is confirmed. |
| AC24 | Give one of two copies with nothing in return. Repeat with the last copy. Receive a card for nothing. | Ask before saving a gift. Refuse the last copy. Undo restores the album. |
| AC25 | Start a pack, select a spare for trade and collect missing numbers in patio mode. Reload, switch albums and return. | Restore each selection in its own album, recheck spares and missing cards, and require confirmation before changing inventory. |

## Backup

**Approved · [D27](DECISIONS.md#backup-and-early-release).** **Mi colección → Más opciones → Copia de seguridad** saves the active album as a file or as text to copy. Restoring compares distinct cards, extras and total before and after, warns if the backup holds fewer cards, and asks before replacing the album.

## Starting with an existing collection

**Approved trial · [D19](DECISIONS.md#initial-duplicate-entry).** In **Añadir mi colección**, mark album slots in a grid grouped by team, then enter extras in number order. Review totals and correct either step before saving. Use the [album controls](DECISIONS.md#album-controls) for immediate individual edits. **Abrir sobre** adds every occurrence to existing counts.

**Observed workflow · Product Owner feedback.** The collector starts with an album organized by team and number. Extra copies are kept in a separate stack sorted by number.

**Approved interaction · [D18](DECISIONS.md#initial-duplicate-entry).** Tap the card number and type the number of extras in the stack. With one 7 in the album, entering 4 for the 7 must show five copies and four extras. Keep 7 BIS separate.

**Prototype behavior.** Existing album slots are locked. Edit their prefilled extras as an absolute count. Show only changed cards in the review list, with collection-wide totals at the top. Save the batch together and allow undo.

## Multi-pack entry

**Trial feedback · 2026-12-22.** A collector with an existing album opens ten packs together and wants to register 60 cards without typing every code. Both numbers are examples. The creator suggested reusing the album grid.

**Confirmed · [D22](DECISIONS.md#multi-pack-grid).** Offer a number grid alongside manual entry in **Abrir sobre**. Each tap adds one copy to this batch, including cards already owned. Keep 7 and 7 BIS separate. Show counts per number, total cards, new cards and extras. Allow correction, review and a return to the grid before saving the batch once. For example, tapping 7 twice with one already owned previews two extras and three copies in the album. If missing, the same taps preview one new card and one extra.

**Team groups · [D23](DECISIONS.md#pack-teams).** Follow the team sections and card order used in **Mi álbum**. Include **Sin equipo** for unassigned cards. The prototype offers an optional team filter and shows the number of copies entered for each team. Review, totals, last-entry removal and saving always apply to the entire batch.

## Weekly fixtures

**Confirmed · [D20](DECISIONS.md#weekly-fixtures).** Show all of this week's league fixtures in **Partidos**. Highlight one or more favorite teams in the list and offer shortcuts to them. Tapping either team or a shortcut shows its cards in the active album with the [same four filters](DECISIONS.md#quantity-filters) as the album. Keep the current week up to date.

**Real album · [D29](DECISIONS.md#real-fixtures-and-a-simpler-home).** Show the next LaLiga matchday with local kickoff times and the update time. Each favorite shortcut shows that team's match. Keep the last data offline and say when an update fails. The 2025–26 album has no cards for Deportivo, Málaga or Racing, while Girona, Mallorca and Oviedo have cards but no matches.

**Test collections.** Show three fictional fixtures per week with a visible disclaimer. Use device-local Monday through Sunday dates. Opponents rotate each week. Only D. Alavés and Real Madrid have cards in the current LaLiga sample. A team outside the catalog gets an explanatory message.

## Proposed trade matching

**Proposed · 2026-12-21 · Pending Product Owner review.** In **Cambiar**, enter the numbers a friend reads aloud from their duplicates, one at a time or as a list. Update two lists as numbers arrive, without requiring the friend to install anything.

- **Me sirven** shows only the friend's offered cards missing from the active collection.
- **Puedo dar** shows the collector's spare copies. If the friend also shares which cards they need, narrow this list to those matches. Their duplicates alone cannot reveal which cards they need.

For example, the collector owns two 473s and no 474. The friend offers 473 and 474. Only 474 appears under **Me sirven**. If the friend needs 473, the collector can offer one. Resolve ambiguous variants before matching. Keep the friend's list temporary and change inventory only after both sides of the trade are reviewed and confirmed.

## Proposed next features

**Proposed · 2026-12-24 · Pending Product Owner review.** In suggested order.

1. **Modo patio.** Implemented on 2026-12-24 under [D31](DECISIONS.md#patio-mode-and-gifts). Build on the matching idea above. Type a number, tap **Siguiente**, see whether it is missing, owned or spare, and have the field clear itself. The iPhone numeric keypad has no Enter key, so a button is required. Needs only one phone with the app.
2. **Regalos.** Implemented on 2026-12-24 under [D32](DECISIONS.md#patio-mode-and-gifts).
3. **Partidos reales.** Implemented on 2026-12-24 under [D29](DECISIONS.md#real-fixtures-and-a-simpler-home).
4. **Compartir lista.** Send missing cards or duplicates as text through the share sheet. Needs HTTPS.
5. **Cambiar por QR.** Show missing cards and spares as a QR code and scan a friend's inside the app to see matches both ways, without a server. Two bits per card fit 590 cards in about 150 bytes. Needs HTTPS for the camera and an in-app scanner.
6. **Valor de las cartas.** Observed on 2026-12-24. Friends often agree that one card is worth two or three others. Uneven trades such as 2 for 5 already work. A personal value per card could show **Das 6 · Recibes 5** in the review as a guide that never blocks a trade. First learn whether values are stable or change with each trade.

## Beyond the trial

The subsequent scope includes reviewed official catalogs, private family profiles and a controlled release process. Public profiles, chat and geolocation are excluded. Installation and offline behavior are planned for phase 9. Voluntary comparison with temporary codes remains a future idea. See the [roadmap](ROADMAP.md) for sequencing.
