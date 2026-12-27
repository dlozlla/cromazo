# LaLiga 2025–26 catalog

**Spain · 2026-12-23 · es-2025-26-v2.** The [bundled data](../data/laliga-2025-26.json) contains 590 records. [D25](DECISIONS.md#season-completion) defines the 570-card goal. The app does not fetch files, images or third-party scripts.

## Coverage and sources

| Release | Codes | Count | Evidence |
| --- | --- | --- | --- |
| Initial | 1–478 | 360 regular, including crests, and 118 special | [Panini checklist](https://www.panini.es/media/paniniFiles/checklist_axl25-26.pdf#page=1) and [collector guide](https://www.panini.es/media/paniniFiles/Guia-completa_Adrenalyn26_compressed.pdf#page=14) |
| Plus | 479–522 and 48 transfer BIS variants | 44 + 48 | [Panini update, page 3](https://www.panini.es/media/paniniFiles/checklist-update.pdf#page=3) |
| Stadiums | Each club's crest number with BIS | 20 optional | [Panini guide](https://www.panini.es/media/paniniFiles/Guia-completa_Adrenalyn26_compressed.pdf#page=10) and [number mapping](https://cartophilic-info-exch.blogspot.com/2026/01/panini-spain-adrenalyn-xl-laliga-2025.html) |

Reviewed the indexed text of the publisher's lists. Page images were unavailable. Compared the base card names and the 48 Plus variants with independent indexes. This is a working transcription. Physical card checks are still useful. Stadiums use descriptive club labels. Multi-player cards can use the series title and have no single team. Other promotional releases, later BIS expansions, limited editions and parallels are outside this version. No reproduction permission for card art was established. Keep scans, source PDFs, club crests and card images out of the repository.

### Reconciliation notes

- The extracted update repeated 123 BIS and misassigned 54 BIS. [Davileti9](https://davileti9.com/adrenalyn-xl-2025-26/) and [Cazacromos](https://cazacromos.com/adrenalyn-laliga-2025-26/) agree on Lookman at 54 BIS, Morente at 122 BIS and Cepeda at 123 BIS. They also clarify Raghouber (190), Luvumbo (233), Guido Rodríguez (334), Sadiq (341), Freeman (346) and Pedraza (350), all BIS. Use the update for the 332 BIS spelling.
- Cross-checks include [Martim Neto at 119](https://www.euro-soccer-cards.com/es/adrenalyn-xl-liga-2025-26/martim-neto-elche-119-axl-liga-2025-26), [Carvajal at 475 and El-Abdellaoui at 505](https://cazacromos.com/adrenalyn-laliga-2025-26/). Display names normalize casing and accents. Search ignores accents.
- Never infer completion from the highest code. The exact set of 48 transfer numbers is reviewed separately from the stadiums. Each BIS has its own stable ID.

## Import a correction

1. Check a new list against the original publisher and an independent reference. Record sources, market, edition, discrepancies and review date here. Extract only factual metadata into a local JSON draft using the bundled format. The command accepts reviewed JSON. PDF transcription is a separate step.
2. Keep the four text fields in order — stable ID, display code, display name, team. Use an empty team for a neutral card. Retain the same IDs across corrections. Increase the numeric suffix of the version.
3. Run `npm run catalog -- /path/to/reviewed.json` for a dry run and review the reported changes. The [edition adapter](../adapters/laliga.ts) validates the version, fields, teams, code ranges, BIS membership, duplicates and gaps. It derives series, categories and sort order. The CLI also compares each code's ID with the bundled release.
4. After review run `npm run catalog -- /path/to/reviewed.json --write`, then `npm run catalog`, the [checks](../README.md#verify) and `npm run preview:file`. Adding new releases or renumbering needs a reviewed mapping and tests first. Never reuse this edition's inventory scope for a new season.

## Next collections

The 2026–27 Spanish trial uses factual checklist data reviewed on 2026-12-27. The creator chose every entry including parallels. The two collector lists were checked against additional indexes where possible. Publisher confirmation and physical checks remain pending.

- [MegaCracks](https://www.decromosconjr.es/megacracks-2026-27-listado/) and [secondary reference](https://davileti9.com/megacracks-2026-27/) — 762 slots including 85 P parallels. Autographs with the same code use distinct player keys.
- [Liga Este](https://www.decromosconjr.es/liga-este-2026-27-listado-checklist/) and [secondary reference](https://davileti9.com/liga-este-2026-27/) — 663 slots including 501 team stickers, 69 signings, 15 ADN, 9 Fantasy, 23 Draft, 23 Kromix, 21 extras and two commemoratives. C1 and C2 are local labels for the left and right commemoratives. Team and series distinguish reused numbers.

The [season adapter](../adapters/season.ts) reads stable key, code, name, team and series. Preserve keys across corrections. Review changes in both JSON files with the [season tests](../tests/unit/season.test.ts). The older catalog CLI applies to Adrenalyn only. Add Adrenalyn XL 2026–27 after checklist publication.
