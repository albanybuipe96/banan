# بَنان (Banan): the plan

> **Status: approved by the maintainer on 24 December 2026,** with the assumptions below.
> The table in section 7 shows what is done.

بَنان means *fingertips*: >بَلَىٰ قَادِرِينَ عَلَىٰ أَنْ نُسَوِّيَ بَنَانَهُ< (القيامة ٤).

**Goal:** a learner who has never typed in Arabic opens the app, starts with two keys, and leaves
able to type a full essay without looking at the keyboard. Each step opens when the one before it
is mastered, as in Mavis Beacon.

![A mockup of the practice screen](design/practice-screen.png)

*A mockup of the practice screen, to settle the look. It is a picture, not the app.*

## 1. Who it is for

- The institute's students, non-native speakers included, and anyone learning on their own.
- Arabic interface first, with English as an option, using Curriculum Designer's method.
- Several learners on one computer, each with their own progress. No accounts, no internet.

## 2. The path

| Stage | What the learner types | Opens when |
|---|---|---|
| 1. الـمفاتيح | New keys, two at a time | at the start |
| 2. الكلمات | Real words made only of the keys learned so far | after the first four keys, then alongside stage 1 |
| 3. العلامات | Hamza forms, punctuation, digits, the taṭwīl; tashkīl as an optional branch | all 28 letters, ة and ى are mastered |
| 4. الـجمل | One sentence at a time | stage 3 is mastered, tashkīl aside |
| 5. الفِقرات | A paragraph of 40 to 80 words | stage 4 is mastered |
| 6. الـمقالات | An essay of 250 words or more, in pages, with pauses allowed | stage 5 is mastered |

Hamza comes before sentences because ordinary Arabic can't be written without it (see the last two
rows below).

### The order of the keys

The home row comes first. After it, the order follows how useful each letter is, not the rows.
The last column is the share of everyday word use that can be typed with the keys so far.

| Lesson | New keys | Words it opens | Share of word use |
|---|---|---|---|
| 1 | ب ت | بت | under 1% |
| 2 | ا ل | باب، بلا، بال | 1% |
| 3 | ي ن | لبنان، بين، التي | 4% |
| 4 | س م | من، السلام، المسلمين | 11% |
| 5 | ش ك | كتاب، كان، يمكن | 15% |
| 6 | ع ف | في، عن، العلم | 23% |
| 7 | ه ق | الله، قال، الفقه | 29% |
| 8 | و ر | هو، يقول، نور | 40% |
| 9 | د ة | قد، عبد، مدينة | 51% |
| 10 | ح ج | محمد، جميع، الـحياة | 61% |
| 11 | خ ى | على، حتى، الشيخ | 66% |
| 12 | غ ث | غير، ثم، الـحديث | 69% |
| 13 | ص ض | بعض، صحيح، الـماضي | 74% |
| 14 | ذ ز | الذي، ذلك، ميزان | 79% |
| 15 | ط ظ | طلب، نظر، طريق | 83% |
| Stage 3 | أ إ آ | أن، إلى، الآن | 97% |
| Stage 3 | ء ئ ؤ | شيء، رئيس، سؤال | 100% |

**Compared with teaching row by row** (home, top, bottom), this order reaches 40% of word use by
lesson 8, where the row-by-row order reaches 30%. Learners meet real language sooner.

*How this was measured:* over the 29,581 purely Arabic-letter words among the 30,000 most frequent
in the `wordfreq` package. Its sources are modern and mostly from the web, so the shares are a
guide, not exact for classical texts. That list also holds many misspellings (الى، اذا، فى), so it
is used only for measuring: **the app's own word lists are written for it and reviewed by the
maintainer.**

### Mastery (adjustable in Settings)

| Stage | Accuracy | Speed (words a minute) |
|---|---|---|
| Keys | 95% | none |
| Words | 95% | 12 |
| Signs | 95% | 12 |
| Sentences | 96% | 18 |
| Paragraphs | 96% | 25 |
| Essays | 97% | 30 |

- A lesson is mastered when both marks are met **twice**, so one lucky try is not enough.
- A "word" is five keystrokes, the usual measure for typing speed, so long and short words count fairly.
- The app keeps accuracy and time for each key. Weak keys return in later drills, and
  the path page offers a practice of their own while there are any.
- A learner who already types can take a placement test and start further on.
- **Mistakes:** in stages 1 to 3 the text waits until the right key is pressed. From sentences on,
  the learner must notice the mistake and correct it with Backspace, as in real typing.

## 3. The keyboard

The app knows three layouts, chosen at the start and in the settings; the computer's own kind is
suggested.

- **Mac**, with the letters where a PC has them (macOS calls it «Arabic - PC»): what a Mac gets first
- **Mac, Apple's arrangement** («Arabic» in macOS), close to the iPad's
- **Windows**, Arabic 101

The first and the last differ only in the digits (١ ٢ ٣ on the Mac) and in the keys drawn.

These 21 letters are in the same place on all, so lessons 1 to 7 are identical:

    ض ص ث ق ف غ ع ه خ ح ج
    ش س ي ب ل ا ت ن م ك

What differs:

| | Apple's arrangement | PC arrangement (Mac or Windows) |
|---|---|---|
| د ذ ر ز و ط ظ ة | bottom row, with ة at the end of the top row | bottom row, except د (end of the top row), ط (end of the home row), ذ (left of 1) |
| ى | Shift + ي | its own key |
| ء ئ ؤ | with Shift | their own keys |
| أ | Shift + ز | Shift + ا |
| لا | ل then ا | its own key, or ل then ا |
| Digits typed | ١ ٢ ٣ | ١ ٢ ٣ on the Mac, 1 2 3 on Windows |
| Taṭwīl | Shift + the hyphen key | Shift + ت |
| Dagger alif (هٰذا) | Option + ا | not on the standard layout |

So the letters come in one order for everybody, with the fingering of the learner's own layout.

- **No need to switch the computer to Arabic.** The app reads which physical key was pressed and
  works out the letter itself. If the computer is already set to Arabic, it works the same.
- لا counts as correct typed either way, and digits are accepted in either form.
- Texts with a dagger alif are marked, and Windows learners get them without it.
- *Source:* the Unicode project's CLDR key maps (release 43). **To check on the maintainer's own Mac
  before lesson content is final**, since the Mac map there describes an older macOS (10.9).

## 4. The texts

Everything ships inside the app, and every text carries its source.

- **Sentences:** short aḥādīth (typed without their takhrīj), ḥikam and proverbs, sayings of the
  Salaf, everyday modern sentences.
- **Paragraphs and essays:** passages from the classical adab and ʿilm books, sīrah and
  biographies. The maintainer approves every one.
- **My texts:** the learner or teacher pastes any text and practises it.
- **The Qur'an, after version 1, with care:**
  - only whole āyāt with their references, never in drills, never cut up or shuffled
  - the āyah on screen is always the correct text; a wrong key is refused, not shown
  - it needs a standard-spelling text. The ʿUthmānī text in Curriculum Designer has signs that
    ordinary keyboards don't type. Tanzil's simple text is the likely source; its terms are to be
    confirmed first
- Arabic text written for the app follows the maintainer's spelling habits (padded forms such as
  الـحديث). Texts before lesson 19 leave the taṭwīl out,
  because its key hasn't been taught yet.

## 5. The look

**Light through coloured glass.** (Changed at the maintainer's request on 25 December 2026; the first
look was a classical book page, as in the mockup above.) Large eight-pointed stars, the family's
own, stand still behind the page like a window, and panels of frosted glass move over them.

| Part | Choice |
|---|---|
| Colours | Deep green `#123d30`, pale green `#e6eee8`, gold `#b8954a`, white glass |
| Glass | One sheet for each large part (the bar, the next step, a chapter, the text, the keyboard); what lies on it is a lighter tile, without blur of its own |
| Arabic type | Amiri for the letters being learned, the practice text and the headings; IBM Plex Sans Arabic, as in Madar, for the interface's small text |
| The bar | Stays in place while the page scrolls. Its icons open a side panel |
| Practice text | Large. Green for typed, red where there was a slip, gold for the next letter |
| Keyboard | A whole one, slim white keys on pale metal, with see-through hands. What isn't learned yet is written faintly |
| One screen | What to do next is in a column, and the lessons beside it, on two pages: the letters and signs, then the texts. Each page is seen at once. No page scrolls in the desktop window |
| Motion | Only the side panel sliding in and a lesson's card rising a little under the mouse, and none when the computer asks for reduced motion |
| Less transparency | When the computer asks for it, the glass becomes plain paper |

**The icons in the bar:** progress, my texts, games, certificates; help, settings; and the learner.
Help, the learner, the keyboard's setting and a short summary of progress work now. The rest says
what it will do and that it is being prepared (`components/panels/ComingPanel.vue`).

One technical risk was tested for this plan: Arabic letters join, and colouring them one at a time
could have broken the joins. In Chromium, with Amiri, words coloured letter by letter kept the same
width, and their joins hold in the mockup above.

**Pages:** choose a learner → the path (the six stages as chapters of a book) → practice → result →
progress → settings.

## 6. How it is built

The same as Madar and Curriculum Designer.

- **Stack:** Electron, Vue 3 `<script setup>`, TypeScript, Pinia, Vite and electron-vite, sql.js for
  SQLite, Vitest and Playwright. Versions start from Curriculum Designer's `package.json`.
- **Builds:** a Mac app for Apple silicon (the maintainer runs `npm run dist`), a Windows installer
  built by GitHub, and a single-file web version.
- **Two halves that never mix:** the rules in plain TypeScript, the screen in Vue.
- **Limits, as errors:** files 300 lines, functions 60, complexity 12, nesting 4.
- **Text:** every word of the interface is in `src/strings/`, in Arabic and English.
- **Names:** kebab-case TypeScript files, PascalCase Vue components.
- **Workflow:** `feature/...` branches from `dev`, one pull request per piece of work, reviewed and
  merged by the maintainer. `AGENTS.md` carries these rules from the first code pull request.

```
shared/        types used by both sides, and the desktop bridge
electron/      window, menus, the database (library/)
src/
  domain/      the rules: layouts/, typing/ (sessions, accuracy, speed), path/ (lessons, mastery),
               drills/ (building practice lines, weak keys)
  content/     word lists and texts, with their sources
  components/  learners/, path/, practice/, keyboard/, progress/, settings/, common/
  stores/      the only place state changes
  storage/     desktop (SQLite) or browser
  strings/     ar-*.ts, en-*.ts
  styles/
```

**What is saved:** `learners`, `attempts` (lesson, accuracy, speed, date), `key_stats` (per learner
and key), `my_texts`, `settings`. Tables change only by adding migrations. The data folder is named
`Banan` from the start, so a later change of title never moves anyone's data.

## 7. The work, in pull requests

| # | Piece | What you can try at the end |
|---|---|---|
| 1 ✅ | **Setup:** the project, CI, `AGENTS.md`, an empty window in the family's look | The app opens |
| 2 ✅ | **The rules:** both layouts, typing sessions, accuracy, speed, mastery | Tests only |
| 3 ✅ | **Practice screen:** the text, the keyboard, finger guidance; lessons 1 to 5 | Type the home row |
| 4 ✅ | **Learners and saving** | Close the app, reopen it, carry on |
| 5 ✅ | **All keys and words,** the path page, weak-key practice | Stages 1 and 2 |
| 6 ✅ | **Signs:** hamza, punctuation, digits, taṭwīl, the tashkīl branch | Stage 3 |
| 7a ✅ | **Sentences, paragraphs, essays** | The full path |
| 7+ ✅ | **Fonts to choose, a clock** with pause and restart, and cards of a sensible size | Settings; any lesson |
| 7+ ✅ | **Sounds:** the keys', and the learner's own music behind the pages | The sound icon in the bar |
| 7b ✅ | **My texts:** paste any text and practise it | Your own texts |
| 8a ✅ | **Progress page:** speed and accuracy by day, and every key | The first icon in the bar |
| 8b ✅ | **Placement test** | On a new learner's path, or in the account |
| 8+ ✅ | **Four games** | The third icon in the bar |
| 8+ ✅ | **The journey** | A fifth game, along al-Ḥarīrī's maqāmāt: five cities so far, more in the book's order |
| 8+ ✅ | **Rewards** | A game of the lesson's keys after every finished lesson |
| 8+ ✅ | **A living background, themes, size of text, marks of mastery** | Settings |
| 8c ✅ | **English interface** | Everything in version 1 |
| 9 | **Finish:** icon, Mac and Windows builds, version 1.0.0 | Install it |

**After version 1:** printed certificates, class reports for a teacher, and
the Qur'an.

## 8. Decisions

Settled by the maintainer (24 December 2026):

1. Several learners on one computer; Arabic interface first, English as an option.
2. Tashkīl is an optional branch, not required for sentences.
3. The mastery marks in section 2 stand.
4. The look in the mockup stands, **but the keyboard on the screen will be redrawn later to look
   more natural and real.** It is kept as a separate part (`components/keyboard/`) for that reason.

Settled by the maintainer (25 December 2026), for piece 7:

5. **Sentences:** short aḥādīth, ḥikam and proverbs, sayings of the Salaf, and everyday modern
   sentences. The aḥādīth are typed without their takhrīj.
6. **Paragraphs and essays:** from the classical adab books, the books of ʿilm and its etiquette,
   and sīrah and biographies.
7. **The Qur'an** comes after version 1, not in piece 7.
8. **The keyboard** was redrawn before piece 7 after all: slim white keys, see-through hands, and
   Arabic letters with small Latin ones. The hands and the Latin letters can be hidden.
