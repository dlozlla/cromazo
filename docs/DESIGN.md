# Cromazo design brief

## Approved direction

Cromazo is the final name. The creator's hand-drawn logo is the starting point for the identity. Aim for a football collection app that young collectors enjoy showing friends. Use recognizable card layouts, clear typography, strong number hierarchy and quick feedback. Avoid corporate dashboard styling and overly childish decoration.

**Sketch observations · 2026-12-21.** A large rounded red-orange C with a narrow yellow outline frames two groups. On the left are a racket, an orange basketball and a black-and-white football. On the right are three green-bordered rectangles with gold details. The tilted top one has red and white stripes. The lower two overlap and have turquoise and white stripes. The creator confirmed that all three represent trading cards.

**Confirmed by the creator · 2026-12-21.** Keep all six interior drawings in the C, including the three separate cards. The C shape and colors can change. Apply this constraint even when exploring small icons.

**Approved mark · 2026-12-21.** The creator selected option B. Use the angular blue C with turquoise trim and all six drawings. The earlier red and blue screen concepts were illustrative. UI colors, type, navigation and wordmark styling still need review.

## Logo assets

- [Scalable master](../assets/brand/cromazo.svg) and [transparent 1024 px PNG](../assets/brand/cromazo.png) for light surfaces. The [dark-surface PNG](../assets/brand/cromazo-dark.png) adds a thin white outline around the C. Leave the space between the six drawings transparent so the dark surface shows through. For export, place a copy of the C's outer path with a white 16-unit round-join stroke behind the original letter.
- [32 px favicon](../assets/brand/favicon-32.png) with simpler string and stripe details. Use the full mark at 64 px or larger to distinguish the six illustrations.
- [180 px touch icon](../assets/brand/apple-touch-icon.png) and white-backed app icons at [192 px](../assets/brand/icon-192.png) and [512 px](../assets/brand/icon-512.png). Installation and device testing remain future work.
- Palette derived from B. Electric blue `#0032F5`, turquoise `#00EFEF`, midnight navy `#031044`, white `#FFFFFF`. The drawings add green `#07A900`, mint `#15E6CA`, gold `#FFBF00`, orange `#FF8200` and red `#F51626`.

![Cromazo on light and dark surfaces at 310, 112, 64, 48, 32 and 16 pixels](logo-sizes.png)

## Design review

1. Receive the photograph privately. Keep it outside the repository. Describe the lettering, shapes, colors, personality and details that are actually visible. Separate observations from guesses.
2. Ask the creator what the elements mean, then what must stay, one question at a time. Record only non-identifying creative constraints.
3. Show a faithful reproduction and a cleaned-up interpretation that keeps the original character. If useful, add a simpler small icon. Compare them side by side at the same scale. Invite changes and let the creator select the direction.
4. After approval, prepare an SVG master, transparent PNG, compact app icon, favicon, PWA icons, light and dark background versions and a palette derived from the artwork. Check legibility and clipping at small sizes, transparency and contrast. Include only approved digital assets. Installation belongs to phase 9.
5. Before finalizing the UI, show meaningfully different rendered screens using the chosen direction. Let the creator try real interactions and explain preferences. Record the approved choices and rationale in [DECISIONS](DECISIONS.md).

## Prototype navigation and components

The trial uses **Mi colección**, **Abrir sobre**, **Partidos** and **Cambiar** in the bottom bar, with **Mis colecciones** and the synthetic profile selector in the header. Compare these with the earlier **Mi álbum** and **Inicio** labels. The creator has yet to validate the navigation and screen styling.

The trial uses a navy header, electric blue progress panel, pale cards and an always-visible trade action. Card rows combine a printed identifier, name, icon, Spanish status and quantity controls. The statistics strip expands for team progress and physical copy totals. The artwork is approved independently of this layout.

**Collection picker.** Keep one full-width native selector visible as the brand scrolls away. Pair the full title and season or sample label with **Elegir**. Keep the controls below it reachable on short screens. Color is supplementary.

**Album and trade controls.** Give **Equipos** the available row width under search. Use the same [quantity controls](DECISIONS.md#album-controls) on each card. Show the selected team and a separate clear button above the [four quantity filters](DECISIONS.md#quantity-filters). Keep **Tengo una** on individual cards alongside the copy count. In **Cambiar**, show both totals on the review button from the first selection. Group the basket by **Doy** and **Recibo**, show remaining copies and use a bin icon for the last selected unit. From **Modo patio**, **Elegir qué doy** moves the wanted cards into **Recibo**, clears the search and range, and selects **Puedo dar**. With no available spares, show **Revisar cambio**. **Seguir cambiando** returns to the search. **Cancelar** clears the basket.

**Collection setup trial.** In **Mi álbum**, use a check for newly marked numbers and a padlock for existing copies. In **Mis repes**, tapping the printed number focuses its numeric field. Offer small corrections with − and +. Show album slots, extras and total copies throughout. Keep the primary action above the bottom navigation. The summary shows before and after counts and a path back to each step.

**Weekly fixtures trial.** Place favorite team shortcuts above the chronological list. Give the star and the team name separate touch targets. Pair gold highlighting with a filled star and an accessible toggle state. Reuse album quantity filters on the read-only team screen.

**Pack grid.** Keep **Por número** and **Cuadrícula** together under **Abrir sobre**. Reuse the album team sections. Keep the selector and last-entry control within reach while scrolling. In MegaCracks show the shared section dropdown instead of the team selector. Use headings for series and teams. Each tap increments a visible per-code count and team subtotal. The review button shows the whole batch count. Show the total, new cards, extras and projected progress. **Quitar último** reverses the most recent entry. Group copies for review, allow corrections and provide **Seguir añadiendo** before the final save.

**Full season.** Put **Inicial + Plus** above the album title. Stack the numeric part and BIS in the number tile. Display club and series under the card name and flag optional cards. Use one decimal place when needed. Stack each statistic above its label on narrow screens. Expand the strip for the target explanation and team totals.

**Album setup undo.** Open a modal with **Cancelar** focused before reversing an entire setup. Explain that confirmation restores the previous quantities. Escape and **Cancelar** close it without saving.

**Team icons.** Use original shields with three-letter labels and club colors in **Equipos**, team headings, grid sections, fixtures and favorites. Keep the team name visible and hide the decorative badge from assistive technology. Official crest assets remain pending a source with reuse permission.

## Interaction checks

- At 390 × 844, 375 CSS pixels wide and additional screen sizes, verify one-handed reach, buttons at least 44 × 44 CSS pixels, no horizontal overflow and visible Cambiar even with the numeric keyboard open.
- Make missing, owned and duplicate states clear with text and icons alongside accessible color contrast. Verify readable text, quantity changes, variant announcements, focus and confirmation feedback with a screen reader.
- Try repeated entries, editing mistakes and cancellation. Check immediate feedback, short purposeful motion, clear empty states and recoverable errors. Include the no-image case.
- Observe someone looking up a number, registering a pack and reviewing a trade on a real phone. Record difficulties and retest agreed changes.
