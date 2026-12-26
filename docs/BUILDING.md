# Building the apps

## The Mac

**On GitHub.** The **Mac app** workflow (`.github/workflows/mac.yml`) builds two disk images on a Mac, copies the
app out of each into Applications and tries it there (`tools/desktop/smoke-test.mjs`). They are kept for 30 days on
the run's page, under «Artifacts»:

| File | For |
|---|---|
| `Banan-<version>-arm64.dmg` | Macs with Apple silicon (M1 and later) |
| `Banan-<version>-universal.dmg` | any Mac, Intel ones too; about twice the size |

It runs on pull requests that touch the desktop app or its packaging, and by hand: Actions ▸ Mac app ▸ Run
workflow.

**On a Mac** with Node.js 22, the same with `npm install`, then `npm run dist` or `npm run dist:universal`.

The app runs on macOS 13 (Ventura) and later, as Electron 45 does.

**It has no Apple developer certificate,** only a signature made on the spot (`"identity": "-"`), which costs
nothing. The first time it opens, macOS says it can't verify it: open **System Settings ▸ Privacy & Security**
and click **Open Anyway**. Without even that signature, Apple silicon says that a downloaded app "is damaged",
and won't open it at all.

## Windows

The **Windows installer** workflow (`.github/workflows/windows.yml`) builds
`Banan-Setup-<version>-x64.exe` on a Windows machine, installs it, tries the installed app
(`tools/desktop/smoke-test.mjs`), uninstalls it, and checks that the learners' progress is still there. The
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
3. Write `docs/releases/<version>.md`: what people read on the download page, in Arabic and English.
4. Merge `dev` into `master`.
5. Tag it: `git checkout master && git pull && git tag v<version> && git push origin v<version>`.

The **Release** workflow (`.github/workflows/release.yml`) does the rest: it builds and tries the apps, and only
if all is well publishes them at <https://github.com/albanybuipe96/banan/releases>, where anyone can
download them and nothing expires. A tag that isn't the version of `package.json` is refused. If a Mac build is
cancelled for want of a machine, press **Re-run failed jobs**: nothing has been published yet.
