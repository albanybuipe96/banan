# The games

«الألعاب» in the bar. Five games. Four grow harder and harder until three lives are gone; the journey
goes on from day to day and has an end:

| Game | What one does | What costs a life | Score |
|---|---|---|---|
| الـمطر (`rain`) | types words as they fall | a word that lands | words typed |
| السلسلة (`chain`) | types words without a slip, and in time | a slip, or time running out | the longest chain |
| الـحفظ (`memory`) | types a line that was seen for a moment | a second wrong key in a line | words remembered |
| السباق (`race`) | races a line against a pace | the other arriving first | the fastest speed beaten |
| الرحلة (`journey`) | types al-Ḥarīrī's maqāmāt along a road from city to city | the water running out | the city reached |

## The rewards

A finished lesson brings a game before the next one (the maintainer's wish).

- **When** (`domain/games/reward.ts`, `rewardWaiting`): the last thing practised finished the lesson, for the
  first time, and its game was not played since. This is worked out from what is saved already, so a
  reward left before its end still waits on the path, also after the app is closed; going on to the next
  lesson lets it go. The result page offers both.
- **Which:** rain, the chain, the race and memory take turns. الرحلة is not one of them.
- **Its words** (`rewardWords`): seven in ten have a new key of the lesson; the others are of the keys
  mastered before. Where there are too few words, as with the first letters, groups of letters are added
  from the lesson's drill. Lessons of signs give words with their signs, numbers, or vowelled words; those
  of texts, words and stretches of their own texts.
- The game's end leads to the next lesson. Its score counts for the best like any other.

The games in the panel stay as they were: every key learned, and the learner's own texts.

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

## What a learner can choose

The gear on each game in «الألعاب», and in the bar over a game being played (which stands still meanwhile):
`components/panels/GameSettings.vue`. Kept with the learner, in `games` (`shared/game-tuning.ts`).

| Game | Speed (50–200%) quickens | Words together | Seconds between |
|---|---|---|---|
| الـمطر | the fall, and how often words come | the most in the sky at once | one word and the next |
| السلسلة | the time for each word | the words shown, this one and those to come | words: a rest before the time runs |
| الـحفظ | how soon the line hides | the words in every line | lines |
| السباق | the other | the words in every race | races |
| الرحلة | the water | — | — |

- **«تلقائي»** is the game as it was made: fitted to the learner, and growing harder by itself.
- **The rules read `setup.tuning`** through `speedOf`, `gapOr` and `tuningOf` (`game.ts`). It may change in the
  middle of a game: it holds from the next word on.
- **In the rain,** a number of words also makes them come often enough to be so many. With both chosen, the
  seconds are counted from when there is room for a word; with seconds alone, there is a word a lane at most.
- **Every game still ends:** where words no longer come quicker, their fall (rain) or the time to read
  (memory) has no least. A test plays the easiest that can be chosen.
- A score counts for the best whatever was chosen.

## The journey

Built around the maqāmāt of al-Ḥarīrī (the maintainer's idea), whose places and words it follows.

- **The way** (`domain/games/cities.ts`): al-Baṣrah, the author's city, then in the book's order Ṣanʿāʾ,
  Ḥulwān, Dimyāṭ, al-Kūfah and al-Marāghah. **More are added at the end**, as the book goes on (next:
  البرقعيدية، المعرية، الإسكندرية). Never change their order: a saved score is a place in it.
- **A road** is six lines of the maqāmah of the city ahead (`content/maqamat.ts`), typed bare, with
  their vowels underneath and one word explained; in the city, all six words are gathered. **Always
  the maqāmāt, for every learner**: the journey is open from the first day. Where a letter isn't learned
  yet its key is lit (`guide` in `game-store.ts`), and the line has more water.
- **The water** is for one line and runs from the first key on, a little less in each city. A slip
  spills some. Without water a life is lost, but not the place in the line; a city gives a life back.
- **A city** is kept as a score the moment it is reached (`game-store.ts`), so nothing is lost by
  leaving. The next journey begins from the last one (`cityReached`), and from al-Baṣrah after the end;
  when cities are added, one who had reached the end goes on to them.
- **The map** (`content/journey-map.ts`) is drawn from degrees east and north, without borders.

**To add a city:** its place in `CITIES`, its lines in `MAQAMAT`, its names in `strings/*-journey.ts`, its
look in `city-plans.ts` and its land in `road-lands.ts`; TypeScript and the tests ask for each.

## The words

`words.ts`, only from letters already learned (not those of the lesson being learned now):

- half from the lessons, half from the learner's own texts, while there are any;
- none comes again until all have come;
- they begin short, and more of them have the letters often missed.

The lines of الـحفظ and السباق are stretches of the learner's texts and of the app's, each once; before
enough letters are known, words in a row.

Typing in a game isn't recorded for the weak keys or the progress: haste would make them look worse
than they are.

## The scenes

Behind each game is a landscape as large as the window, painted in code (`src/scenery/`): no pictures,
no people and no animals but al-Ḥārith, Abū Zayd and the camel of the journey (below). (The background of the app may have birds and
fish, for a learner who chooses them: see `docs/INTERFACE.md`.)

| Game | Scene | What moves it |
|---|---|---|
| الـمطر | a storm over a valley (`storm.ts`) | the storm grows with the score; the river rises, with lightning, when a word lands |
| السلسلة | a gorge at dusk (`gorge.ts`) | the chain crosses it, twenty links to a side; broken, it falls |
| الـحفظ | an old library at night (`library.ts`) | the lamps sink while the line is hidden, and more are lit as lines are remembered |
| السباق | a desert road (`desert.ts`) | the land goes by as fast as one types; each race won brings night, dawn or dusk |
| الرحلة | the land around each city (`road.ts`, `road-lands.ts`, `city.ts`, `city-plans.ts`) | the city ahead grows with every letter, and each has its own land and hour |

**Al-Ḥārith b. Hammām** rides the journey's road, as the maintainer asked: the lines are in his voice. He has a
cloak and a turban, and no face (`rider.ts`); his camel paces, the two legs of a side together (`camel.ts`).
`al-harith.ts` moves them:

- they go as far as is typed, over the ground as it rises and falls, and stand when nothing is typed;
- as the water goes down, the skin at the camel's side empties and its head hangs;
- come to a city, he rides away to it, the camel kneels, and he waits on his feet until one sets off;
- they have the light of each hour (`TRAVELLER_COLOURS`).

**Abū Zayd al-Sarūjī** is in each city as al-Ḥārith finds him there, large at the left of the keyboard
(`abu-zayd.ts`, with `person.ts` for the cloak, the turban and the arms; he has no face either). His name is
over him, with al-Ḥarīrī's own words for how he looks (`content/abu-zayd.ts`; the pages are in `docs/TEXTS.md`):

| City | Who he seems | In the book |
|---|---|---|
| صنعاء | a preacher with the staff, water skin and wool of a wandering worshipper | «عليه أهبة السياحة»، and al-Sharīshī's explanation of it |
| حلوان | a shabby man with a thick beard, among the books | «ذو لحية كثة وهيئة رثة»، in «دار كتبها» |
| دمياط | a traveller talking with his son | «وعليهما بردان رثان» |
| الكوفة | a guest bent by travel, who knocks at the door at night | «محقوقفا مصفرا» |
| الـمراغة | a man sitting at the edge, who gives out a letter without dots, then with | «كهل جالس في الحاشية» |

- He isn't in البصرة, where the road begins, for he hasn't been met yet; nor on the road. Cities added later need
  his guise in `GUISES` and `ABU_ZAYD`: a test asks for both.
- The books, the bookstand, the carpet, the sheet and the patches are ours, to show the place.

- A scene has three parts (`scene.ts`): `fit` paints its sheets for a size of window, `move` lets time
  pass with the game as it is, `show` puts the sheets together. Painting once and only moving
  afterwards is what keeps it light.
- `components/games/SceneView.vue` shows it, stands still with the game, and shakes when a life is lost.
- **Little motion:** with the computer's setting for it, a scene is a picture that changes only with the
  game: no rain, shaking or flashes.
- Lightning is never more than two flashes in a second, whatever happens: quick flashes can make people
  ill. Keep it so.
- Words over a scene are light, with a shadow. Keep bright things (a sun, a lamp) away from the middle.
