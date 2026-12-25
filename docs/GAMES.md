# The games

«الألعاب» in the bar. Four games, each harder and harder until three lives are gone:

| Game | What one does | What costs a life | Score |
|---|---|---|---|
| الـمطر (`rain`) | types words as they fall | a word that lands | words typed |
| السلسلة (`chain`) | types words without a slip, and in time | a slip, or time running out | the longest chain |
| الـحفظ (`memory`) | types a line that was seen for a moment | a second wrong key in a line | words remembered |
| السباق (`race`) | races a line against a pace | the other arriving first | the fastest speed beaten |

## How they are made

- **The rules** are plain TypeScript (`domain/games/`): `start`, `tick` (time passing) and `press` (a
  character typed) each give a new state. `tests/unit/games/` plays them to the end.
- **`stores/game-store.ts`** holds the game, feeds it, and saves the score. `use-game-loop.ts` lets time
  pass, one picture of the screen at a time.
- **`components/games/`**: `GamePage.vue`, and a field for each game.
- To add a game: its rules, its id in `GameId` and `GAMES`, its field in `GamePage.vue`, its words in
  `strings/ar-games.ts` and an icon by its id.

## How hard

Each begins well under the learner's own pace (`paceOf`: the last ten practices in words) and grows by a
small part with every step (`harder`). One who types at their usual pace goes on for two or three
minutes, which a test checks.

## The words

`words.ts`, only from letters already learned (not those of the lesson being learned now):

- half from the lessons, half from the learner's own texts, while there are any;
- none comes again until all have come;
- they begin short, and more of them have the letters often missed.

The lines of الـحفظ and السباق are stretches of the learner's texts and of the app's, each once; before
enough letters are known, words in a row.

Typing in a game isn't recorded for the weak keys or the progress: haste would make them look worse
than they are.
