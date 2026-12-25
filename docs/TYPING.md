# Keys, typing and mastery

The rules behind practice, all in plain TypeScript (`src/domain/`).

## Layouts (`domain/layouts/`)

`key-places.ts` says where each physical key is and which finger presses it; `mac-pc-layout.ts`,
`mac-apple-layout.ts` and `windows-layout.ts` say what each key types. A layout's `keys` says which
keyboard is drawn, so the two Mac arrangements share one. A press is read by its **physical key**
(`KeyboardEvent.code`), so the computer's own language doesn't matter. `pressFor` goes the other
way, from a character to the press that types it, for the keyboard on the screen.

The characters come from the Unicode project's key maps (CLDR 43). Apple's describe macOS 10.9.
The Mac's PC arrangement has no map there: its letters follow the maintainer's picture, and its Shift
characters are taken from Windows. Check both on a real Mac before 1.0.

## A typing session (`domain/typing/session.ts`)

A session is one line being typed. The text waits at a wrong key; the slip belongs to the letter
that was wanted. Windows' لا key gives both letters in one press, and is right wherever ل then ا
is wanted. Digits are right in either form. Two marks on one letter (a shadda and its
vowel) may be typed in either order.

- **Accuracy** is right presses out of all presses.
- **Speed** is in words of five characters a minute, from the first press. A wait longer than five
  seconds counts as five: resting isn't slow typing.

## Whole texts (`domain/typing/correcting.ts`)

From sentences on, typing is as in real life. A mistake stays, in red, and the learner goes back to it
with Backspace. Ten characters after it the keys stop answering, so that nobody has to erase a whole
page, and a page ends only when nothing in it is wrong. A corrected mistake still counts against
accuracy; the right letters erased on the way back don't count twice, but their time does.

`drills/text-practice.ts` chooses what is typed: five sentences, or one passage cut into pages of about
three lines, at a pause where there is one. Texts come in turn, so that all are met before any comes
back. Each page starts its own clock, so one can rest between pages. An essay left in the middle is
kept for its learner while the app is open.

## Lessons and mastery (`domain/path/`)

Each lesson (`lessons.ts`) has a *keys* part and, from the second, a *words* part (*phrases*, for
punctuation and digits). Attempts are saved under a lesson's number, so lessons are never renumbered. A lesson of whole texts has one part. A part is
mastered when its marks are met twice (`mastery.ts`), which opens the next. What is mastered stays open.

**Gentler or stricter marks** (`marksFor` in `mastery.ts`) are the learner's choice: gentle asks for five
points less accuracy and 0.6 of the speed, strict for two points more and one and a half times the
speed. Attempts are always judged by the marks chosen now, so when they are changed the place reached is
saved in `Learner.startsAt`: nothing that was open closes. The placement test and the weak keys always
go by the usual marks.

## The placement test (`domain/placement/`)

For one who already types. A line for every few lessons, made of the lessons' own words with every
new key in it, then two sentences and a page of a paragraph. It is typed without guidance.

- After each step `stoppedAt` says whether it is passed, or which lesson to start from: the first with
  a key that is missed (one slip is forgiven) or searched for (over 1.5 s), or the step's first lesson
  when all is right but slower than the path asks. The test ends there.
- One who passes all starts at the essays (34). The tashkīl isn't asked about.
- The place is saved as `Learner.startsAt`, and only if the learner accepts it. `passesOf` counts what
  is before it as mastered. No attempts are made up. A later test can only move it forward.
- The test's own typing is recorded, under `placement`, for the progress and the weak keys.

## Drills (`domain/drills/`)

A keys drill starts with the two new keys alone, then mixes in the earlier ones, half the letters
staying new. ة and ى only ever end a group, as they only ever end a word. Letters put together by chance can spell a coarse word, so a group holding one of the
words in `unwanted-words.ts` is made again. A words drill takes its words from `src/content/words/`.
Chance comes from a seed (`random.ts`), so tests can repeat a drill.

## Weak keys (`weak-keys.ts`)

A letter is weak when, over the last two weeks, more than one press in twenty on it was a slip (and
it was pressed at least ten times). Weak keys come up more in the next lessons' drills, and get a
practice of their own (`review-drill.ts`): letters, then real words that hold them. That practice is
beside the path: it is saved, but never needed to go on.

## Signs (`sign-drills.ts`)

Stage 3 teaches hamza's forms like any letters (إ only begins a group, ء only ends one), then the
taṭwīl, punctuation and digits. A sign alone means little, so each is drilled where it belongs:
punctuation after a word, the taṭwīl after the article, digits in numbers.

The tashkīl (lessons 24 and 25) is a branch: it opens once every key of the main path is mastered, and
nothing waits for it. A weak sign's own practice is made of the phrases that use it.

The dagger alif (هٰذا، علـىٰ) is not taught: the standard Windows layout has no key for it. The words
to type are written without it.
