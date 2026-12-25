# Learners and saving

## What is saved

`shared/learning.ts` describes it, for the page and the database alike:

- **learners**: a name, a keyboard (Mac or Windows), and how it is shown (hands and how faint, Latin letters),
  and the fonts chosen for the texts for the interface, and what is heard (the keys' sound, music on or off, how loud each is),
  what is behind the app
- and the lesson the placement test put the learner at (`startsAt`)
- **attempts**: every finished practice, with its accuracy, speed and time
- **key days**: for each character, its presses, slips and time, added up by day, so that a
  weakness that has been overcome can be left behind
- **own texts**: what the learner pasted, with its title, whether its marks are typed, and the place
  reached
- **scores**: every game played to its end
- who was here last

The learner's own music is kept apart, in IndexedDB (`docs/SOUNDS.md`).

Mastery is never saved: it is worked out from the attempts each time (`domain/path/mastery.ts`). A
practice left before its end is not saved.

## How

`stores/learning-store.ts` holds the data. Every change is shown and saved at once. If a save fails,
a red line under the header says so and the app goes on; it disappears when a save works again.

What each save does is written twice: in TypeScript for the page and the web version
(`domain/learners/change-saved.ts`), and in SQL (`electron/library/learning.ts`).
`tests/unit/desktop/database.test.ts` makes the same changes to both and compares them.

| | Where |
|---|---|
| Desktop, Mac | `~/Library/Application Support/Banan/banan.sqlite` |
| Desktop, Windows | `%APPDATA%\Banan\banan.sqlite` |
| Web version | the browser's localStorage, under `banan-v1` |

The store sends plain copies (`plain` in `learning-store.ts`): Electron can't pass on Vue's wrapped
objects. The tests' `fakeStorage` refuses them as it does.

## Safety copies (desktop)

Next to the database: the file as it was when the app last started
(`banan.previous-session.sqlite`) and one copy a day for the last fourteen days (`Daily copies/`). A
file that can't be opened is put aside, never deleted, and the learner is told where it is.

## Changing the tables

Add a migration at the end of `electron/library/schema.ts`. Never edit one that has shipped.
