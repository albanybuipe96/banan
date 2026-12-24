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
shared/          the bridge: the contract between the desktop app and the page
electron/        the desktop app: main.ts, the window, the menus, preload.ts (the bridge)
src/
  domain/        the rules
  content/       word lists and texts, with their sources
  components/    the screen
  stores/        Pinia stores: the only place state changes
  composables/   listening to the keyboard
  strings/       every word of the interface
  styles/        one stylesheet per area; the colours and type are in base.css
  assets/        fonts (with their licences) and the star pattern
tests/           unit/ (Vitest), e2e/ (Playwright)
```

## The desktop app and the web version

Both are the same page. The desktop app opens it from disk and gives it `window.bananDesktop`
(`shared/desktop-bridge.ts`); the web version packs it into one HTML file (`npm run build:web`) and
has no bridge. The page never uses Node.js, and nothing is loaded from the internet: the page's
Content-Security-Policy forbids it.
