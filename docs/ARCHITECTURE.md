# Architecture

## The two halves

| Half | Folders | What it knows about | Vue? |
|---|---|---|---|
| **The rules** | `src/domain/`, `src/content/` | Keyboard layouts, typing, lessons, mastery, texts | No: plain TypeScript |
| **The screen** | `src/components/`, `src/stores/`, `src/composables/` | Pages, buttons, the keys being pressed | Yes |

The rules are tested with plain input and output; changing a button can't change how accuracy is
counted.

## Folders

```
shared/          what both sides agree on: the saved data (learning.ts) and the bridge between them
electron/        the desktop app: main.ts, the window, the menus, preload.ts (the bridge),
                 library/ (the SQLite database)
src/
  domain/        the rules
  content/       word lists and texts, with their sources
  scenery/       the landscapes behind the games, painted in code
  components/    the screen
  stores/        Pinia stores: the only place state changes
  storage/       saving: the desktop database or the browser
  composables/   listening to the keyboard
  strings/       every word of the interface, in Arabic (ar-*) and English (en-*)
  styles/        one stylesheet per area; the colours and type are in base.css
  assets/        fonts (with their licences) and the star pattern
tools/           drawing the hands and the icon; trying the installed Windows app
tests/           unit/ (Vitest), e2e/ (Playwright)
```

## The desktop app and the web version

Both are the same page. The desktop app opens it from disk and gives it `window.bananDesktop`
(`shared/desktop-bridge.ts`); the web version packs it into one HTML file (`npm run build:web`) and
has no bridge. The page never uses Node.js, and nothing is loaded from the internet: the page's
Content-Security-Policy forbids it.
