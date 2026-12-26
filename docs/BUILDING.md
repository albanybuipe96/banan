# Building the apps

## The Mac

On a Mac with Apple silicon, with Node.js 22:

```sh
npm install
npm run dist            # dist/Banan-<version>-arm64.dmg
npm run dist:universal  # Apple silicon and Intel in one app
```

It runs on macOS 13 (Ventura) and later, as Electron 45 does.

The app is not signed with an Apple developer certificate. The first time it opens, macOS says it can't
verify it: open **System Settings ▸ Privacy & Security** and click **Open Anyway**. If macOS says that the
app "is damaged", run `xattr -cr /Applications/Banan.app`.

## Windows

The **Windows installer** workflow (`.github/workflows/windows.yml`) builds
`Banan-Setup-<version>-x64.exe` on a Windows machine, installs it, tries the installed app
(`tools/windows/smoke-test.mjs`), uninstalls it, and checks that the learners' progress is still there. The
installer is kept for 30 days on the run's page, under «Artifacts». It runs on pull requests that touch the
desktop app or its packaging, and by hand: Actions ▸ Windows installer ▸ Run workflow.

It is for 64-bit Windows 10 and 11, and installs for the current user without asking for an administrator.
It isn't signed, so SmartScreen warns the first time: **More info ▸ Run anyway**.

## Where the progress is

| System | Folder |
|---|---|
| Mac | `~/Library/Application Support/Banan/` |
| Windows | `%APPDATA%\Banan\` |

Installing a newer version over an older one, or removing the app, leaves it alone.

## The icon

`tools/icon/render.mjs` draws it and writes every file made from it: `assets/icon.icns` (Mac),
`assets/icon.ico` (Windows), `assets/icon-1024.png` and `src/assets/favicon.png` (the browser's tab).
«بَنان» is the fingertips, so a key bears the print of one: ridges of green and gold that meet as the halves of
Isnād's book do, with the book at their heart and the dot of «ب» under it. The book is the logo of
`src/assets/logo/isnad-logo.ts`, whose shapes and colours aren't to be changed. The small sizes have plainer
drawings, with fewer ridges and a larger book.

```sh
CHROME_PATH=/path/to/chrome node tools/icon/render.mjs
```

## A new version

1. Change `version` in `package.json` (and `npm install`, for `package-lock.json`).
2. In the CHANGELOG, give what is under "Unreleased" a heading with the version and the date.
3. Merge `dev` into `master`, then build.
