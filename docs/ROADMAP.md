# Cromazo roadmap

The handover set the phases. [D28](DECISIONS.md#backup-and-early-release) moved the release without accounts ahead of sign-in and cloud storage on 2026-12-24. Rows appear in delivery order and keep their original numbers. Change the order only by explicit agreement. [Progress](PROGRESS.md) tracks actual delivery and the [current plan](IMPLEMENTATION_PLAN.md) details the next work. Each phase builds on the preceding result.

| Phase | Priority and dependency | Evidence to close |
| --- | --- | --- |
| 0 · Handover | Review existing work, reconcile scope, roles and decisions, and prepare the plan. | A new session can find the current state, open questions and next action in the workspace. |
| 1 · Creative direction | Start from the creator's private drawing and explanation. | The creator chooses a rendered direction. Record what to preserve and check approved assets at small sizes. |
| 2 · Architecture and foundation | Define the domain, catalog, inventory, storage boundary, structure and test approach. Review major trade-offs with the Technical Architect. | Record the storage decision, profile isolation design, toolchain and verification plan before building the app. |
| 3 · Local prototype | Deliver the first useful branded screen early, then the full local trial below. | Provide a running local preview and verified critical journeys without accounts or service credentials. |
| 4 · UX validation | Observe the creator using the app on mobile. | Review 390 × 844, 375 px and other sizes, actual device behavior, accessibility, speed, errors and empty states. Implement and retest agreed changes. |
| 5 · Real catalog | Research official sources, build repeatable imports and review corrections, variants, optional cards and image rights. | Reconcile counts and provenance. Use the [reviewed season](CATALOG.md) by default and keep the original sample for regression testing. Preserve inventories and follow [D25](DECISIONS.md#season-completion). |
| 5b · Backup | Export and import an album ([D27](DECISIONS.md#backup-and-early-release)) before anyone enters a real collection. | A backup made on one origin restores on another. Confirm on a real iPhone. |
| 8 · Release without accounts | Complete authorized GitHub configuration, CI and a static HTTPS release. No accounts or server data. | Verify branch protection, green CI, security headers and rollback. Obtain explicit release approval before publishing. |
| 8b · Current season | After release preparation, review MegaCracks and Liga Este 2026–27, then Adrenalyn XL 2026–27 when available ([D34](DECISIONS.md#release-and-season-priorities)). | Check each edition against physical cards and verify album isolation. |
| 9 · PWA and offline | Enable installation, home screen icons, caching and offline use. | Test installation, disconnection, updates and recovery on a real device. |
| 9b · Trial with friends | Observe friends using the release. | Decide with evidence whether accounts and cloud storage are worthwhile. |
| 6 · Authentication (conditional) | Only if 9b justifies it. Start from [P4](DECISIONS.md#p4-accounts-if-the-trial-justifies-them). | Review session protection, access boundaries, minors' data and privacy with the Technical Architect before connecting live data. |
| 7 · Cloud persistence (conditional) | Add Supabase, migrations, authorization, synchronization and reviewed local import. | Verify AC6 family isolation, consistency, export, deletion, concurrency, retries and rollback in isolated tests. |
| 10 · Beta and exploration | Gather real usage feedback and prioritize experiments with the Product Owner. | Record which ideas to pursue or drop and why. |

## Proposed increments within phase 3

These increments preserve the useful parts of the earlier M1–M6 plan. They implement the [acceptance scenarios](PRODUCT.md#acceptance-scenarios) without changing the approved phase order.

1. **Foundation and first screen.** Apply the phase 2 choices on a branch. Add the npm lockfile, scripts, README and initial CI checks. Show the creator a mobile number lookup with 7 and 7 BIS, separate states and large tap targets. Cover AC1 and AC3.
2. **Local album.** Add profiles, sample collections, direct quantity edits, filters, name search, undo and statistics. Test AC5, local AC6 and AC7–AC9 including restarts.
3. **Trades.** Complete two-sided selection, review, cancellation and atomic confirmation. Exercise AC3, AC4 and AC10.
4. **Packs.** Implement ordered preview, corrections, completion change, cancellation, confirmation and batch undo. Exercise AC2, AC5 and AC10.
5. **Trial readiness.** Run the full local suite and production build. Inspect the preview and record mobile, accessibility and persistence results. Document setup and known limits.

Prepare checks alongside the code. Run them on every eligible GitHub event once connected. Phase 8 completes operational configuration. It does not defer testing or authorize an earlier push.

## Future ideas

Camera recognition, sharing missing or duplicate lists, voluntary comparison through temporary codes, [matching a friend's duplicates](PRODUCT.md#proposed-trade-matching), suggested trades, achievements, more sports and new collection types are candidates for phase 10. None is required for the local trial.
