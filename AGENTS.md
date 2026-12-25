# AGENTS.md: working on بَنان (Banan)

Instructions for any coding agent (and any new developer) working in this repository. Read this
first, then `docs/PLAN.md`. `CLAUDE.md` only imports this file.

## What the app is

بَنان (Banan, "fingertips") teaches typing in Arabic step by step, as Mavis Beacon does: two keys,
then words, sentences, paragraphs and essays, each step opening when the one before it is mastered.
It works offline, as an Electron app on macOS and Windows and as a single-file web version. The
interface is Arabic and right to left; English is a choice in the settings. It belongs with Madar and Curriculum
Designer, with their green and gold; its look is glass (docs/PLAN.md, section 5). Developer: Albany Buipe (Isnād Institute,
isnaadinstitute.org).

## Workflow

- **Branches:** `master` is the default branch; all work goes into **`dev`**. Never commit to `dev`
  directly: branch from `dev` (`feature/...`) and open a pull request into `dev`.
- **One pull request per piece of work**, reviewed and merged by the maintainer; never merge one
  yourself. Before pushing more to a branch, check that its pull request is still open; if it was
  merged, branch again from `dev`.
- **Don't build the .dmg.** The maintainer runs `npm run dist` on his Mac. The Windows installer is built
  and tried by the Windows installer workflow on GitHub (`docs/BUILDING.md`).
- **Questions to the maintainer** are asked as choices he can click, not as a list to answer in
  writing.

### Before every pull request

1. `npm run check`: lint, format check, typecheck and unit tests.
2. `npm run build` and `npm run build:web`.
3. The end-to-end suite: `npx playwright test` (it builds the web version itself; with a local
   Chrome, set `CHROME_PATH=/path/to/chrome`).
4. A fresh-clone check: clone the branch elsewhere, then
   `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && npm run check`.
5. **Break each new behaviour on purpose and confirm a test catches it.** Then put it back.
6. Update the docs in `docs/` and the CHANGELOG's "Unreleased" section to match.

## Code rules

- **Stack:** Vue 3 `<script setup>` + TypeScript, Pinia option stores, Vite and electron-vite,
  sql.js (SQLite in WebAssembly) for the desktop database.
  Tests: Vitest (happy-dom) and Playwright.
- **Two halves that never mix:** the rules (`src/domain`, `src/content`) are plain TypeScript with
  no Vue; the screen (`src/components`, `src/stores`, `src/composables`) uses Vue. State changes
  only in stores. See `docs/ARCHITECTURE.md`.
- **Size limits are errors, not warnings** (ESLint): files ≤ 300 lines, functions ≤ 60 lines,
  complexity ≤ 12, nesting ≤ 4 (comments and blank lines don't count). Keep CSS files under 300
  lines too.
- **Prettier:** no semicolons, single quotes, width 100 (Markdown is not formatted).
- **Naming:** kebab-case TypeScript files, PascalCase Vue components.
- **Text:** every interface string lives in `src/strings/ar-*.ts`, with its English in `en-*.ts`
  (TypeScript refuses a set that misses one), and is used as `t.section.key` from `@/strings`; none
  in components. Read it where it is shown, never into a constant when a file loads: the language
  changes live. Numbers go through `t.common.number` / `digits`. Arabic to be typed carries its own
  `dir="rtl"`. The Electron main process keeps its own in `electron/strings.ts`.
- **Arabic spelling:** the maintainer's forms: علـىٰ، إلـىٰ، هٰذا، ذٰلك, and the taṭwīl after the
  article before م ج ح خ (الـمفاتيح، الـحروف). Digits shown in the interface are ٠–٩.
- **Comments:** plain English, explaining *why*.
- **The database:** tables change only by adding a migration at the end of
  `electron/library/schema.ts`; never edit one that has shipped.
- **The data folder's name is `Banan`** (`APP_NAME` in `electron/strings.ts`). Never change it:
  learners' progress is found by it.

## Where things are explained

| Topic | Page |
|---|---|
| What is being built, in what order, and what was decided | `docs/PLAN.md` |
| Folders, the two halves, the desktop app | `docs/ARCHITECTURE.md` |
| Layouts, typing sessions, accuracy, speed, mastery, drills | `docs/TYPING.md` |
| The practice screen, and replacing its keyboard | `docs/PRACTICE.md` |
| The typing hands and rendering their pictures | `docs/HANDS.md` |
| The sentences, paragraphs and essays: sources and spelling | `docs/TEXTS.md` |
| Learners and saving: SQLite, the browser, safety copies | `docs/SAVING.md` |
| The keys' sounds, and the learner's music | `docs/SOUNDS.md` |
| The games: their rules, how hard, their words | `docs/GAMES.md` |
| The certificates: when one comes, printing, the logo | `docs/CERTIFICATES.md` |
| The Mac app, the Windows installer, the icon, a new version | `docs/BUILDING.md` |
| The look, the bar and the side panel | `docs/INTERFACE.md` |
