# Cromazo handoff · 2026-12-28

## Start here from an iPhone

Use [dlozlla/cromazo](https://github.com/dlozlla/cromazo) and **feature/visible-collection** while its [pull request](https://github.com/dlozlla/cromazo/pulls?q=is%3Apr+head%3Afeature%2Fvisible-collection) is open. PR #2 merged into main at `77728e6`. After this change merges, start new work from updated main on a new branch. Check the actual branch and PR before editing. The older SHA-1 working copy is unrelated to the cloud checkout.

Read [AGENTS.md](AGENTS.md) for product authority, privacy and working rules, then [PROGRESS](docs/PROGRESS.md), [DECISIONS](docs/DECISIONS.md) and [the plan](docs/IMPLEMENTATION_PLAN.md#next-work). Speak Spanish from Spain. Keep UI copy Spanish and technical writing, code and tests in English. The Product Owner decides UX, priorities and collection rules. The supervising adult owns infrastructure, privacy, GitHub and releases. Keep main protected. Get explicit permission for public pushes, merges and deployments.

Use the GitHub connection for this repository. Do not copy credentials, signing keys, local notes, real backups or browser storage into the environment. From the repository root verify the SHA-256 checkout, branch or source commit, and clean working tree. A cloud task may have its own work branch. Verify that it contains this file and the picker test before continuing.

```sh
git status -sb
git rev-parse --show-object-format
git log -1 --oneline
git ls-files HANDOFF.md tests/mobile/collection-picker.spec.ts
```

## Current product and implementation

- Phase 8, friend trial preparation. First Vercel release reported working. This branch adds a persistent collection selector with name, season and **Elegir**. The color changes by catalog. Keep **Cambiar** accessible even with the software keyboard open.
- Real albums start empty. Adrenalyn XL LaLiga 2025–26 targets 570 cards with 20 optional stadiums. MegaCracks 2026–27 counts all 762 slots including parallels and shares one section dropdown across screens. Liga Este 2026–27 counts 663 slots and requires team context for reused numbers. Preserve both sample albums, stable IDs and goals. See [catalog sources](docs/CATALOG.md).
- Profiles use an alias and icon. A spare is a copy beyond the first. Review changes before saving a pack or trade, protect the last copy, support gifts and undo. Patio selections lead to **Elegir qué doy** when spares exist.
- Next.js static export, React and strict TypeScript. Keep rules in `domain/`, operations in `application/`, persistence and sources in `adapters/` and UI in `components/`. Header and responsive rules live in `components/Cromazo.tsx` and `app/styles.css`. See [architecture](docs/ARCHITECTURE.md).
- IndexedDB separates profiles and albums. Session storage keeps tab drafts and the chosen catalog. Local storage remembers the profile. No remote database or accounts. Cloud tasks transfer code only. A preview, production and a different browser have separate data. Use the reviewed album backup flow before switching origins. Never commit exports.

## Cloud setup and local commands

Use a Linux environment with Git supporting SHA-256, Node.js 26.12.0 from `.nvmrc` and bundled npm. For a reusable [Codex Cloud environment](https://learn.chatgpt.com/docs/environments/cloud-environments), attach only this repo, request the pinned runtime and use the install commands below. Allow setup to fetch packages, Chromium and Linux dependencies. No startup service is needed. The automated tests mock live fixtures. Keep task network access restricted to what the task needs.

If using nvm locally, run `nvm install` and `nvm use` first. Verify the runtime in the task itself.

```sh
node --version
npm --version
npm ci
./node_modules/.bin/playwright install --with-deps chromium
```

On macOS use `./node_modules/.bin/playwright install chromium`. For development run `npm run dev -- --hostname 127.0.0.1`. For the static release run `npm run build` then `npm start`. Both default to port 3000. Use the Vercel PR preview on the phone. A cloud container's localhost is internal. [README](README.md) also covers a local Wi-Fi trial.

**Required environment variables and secrets — none.** No .env file is needed. Optional `PORT` controls the static server. CI sets `NEXT_TELEMETRY_DISABLED`. Build tools manage `NODE_ENV` and npm supplies `npm_execpath`. No personal API keys or Vercel credentials are needed. Live fixtures use a public TheSportsDB endpoint.

## Checks and next tasks

Run from the root in this order. The browser suites serve the export on port 3198 themselves. Keep that port free and run the suites sequentially.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview:file
npm run test:integration
npm run test:e2e
```

Local result on Node 26.4.0 — lint, types, 83 unit tests, static export, portable preview and 45 browser cases passed. Check GitHub Actions for the pinned Linux run and required `ci` job. This handoff has not been tested inside the user's Codex Cloud account.

1. Review the PR preview on an iPhone. Scroll deep into a pack grid, switch albums, open **Cambiar** and check the title, season, keyboard and draft isolation. Try VoiceOver, sharing and backup recovery with synthetic data.
2. Check [the pending tasks](docs/IMPLEMENTATION_PLAN.md#next-work), especially physical catalog verification, provider terms and the trial with friends. Keep Adrenalyn 2026–27 pending checklist review.
3. Discuss offline installation next. Cloud coding does not change the app's local-first storage. Revisit accounts or sync only with approval. Leave merging and production release to the maintainer.
