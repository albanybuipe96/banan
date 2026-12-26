# The look, the bar and the side panel

What the look is and why is in `docs/PLAN.md`, section 5.

## Glass

- The colours and the glass itself are variables in `styles/base.css` (`--glass…`). A new look, or
  the night one, begins there.
- `AppBackdrop.vue` shows what the glass is held up to (see below). Without something behind it, glass
  is only a pale box.
- **The text to type is on real glass** (`components/glass/`). `lens-map.ts` works out how a thick
  pane with a rounded bevel bends light (Snell's law) and gives it as a picture; `use-lens.ts` draws
  it at the pane's size, and `GlassPane.vue` bends what is behind with it, blue a little more than
  red. `styles/glass-pane.css` adds the light on the glass. It is clear at the rim, where it is
  seen, and milky in the middle, where it is read through: keep it so. Only Chromium (the desktop
  app, Chrome, Edge) can do this; elsewhere the pane is frosted. How far it bends is `BEVEL` and
  `THICKNESS`.
- **Blur is costly.** Only large sheets have it (`.glass-page`, `.chapter`, the bar, the
  side panel). Tiles on a sheet are lighter, with no `backdrop-filter`.
- **No page scrolls** in the desktop window, down to its smallest size. The path page shares out the
  height it has (`styles/path.css`): the lessons stand in rows of five, so `CHAPTERS` keeps its
  chapters in fives. Sizes on a lesson's tile follow the tile (`cqh`, `cqw`). In a window smaller
  than the app allows, on a phone or when zoomed far in, it scrolls.
- The practice page is as tall as its window, down to 1000 × 670. The keyboard lies at the bottom, as
  on a desk, and the hands come in from below the window's edge; the glass stands in the middle of
  the room above. What doesn't fit would be cut off, so the end-to-end tests check every part
  (`practiceOverflow`).

- **Cards have a tallest size** (`--tallest` in `styles/path.css`), so that a tall window leaves room
  below them instead of drawing them out.

## What is behind the app

The learner chooses it in the settings (`Learner.background`): the family's stars, or a valley. Both
are painted in code (`src/scenery/`) and are a `Backdrop` (`backdrop.ts`): they live by themselves
(`move`), and answer the typing: `travel` for each character, `shine` for a finished line, `shade` for a
mistake.

- **The stars** (`stars.ts`) turn, ring within ring, with a light passing through them. Typing turns
  them faster; a finished line sends a wave of gold through them.
- **The valley** (`valley.ts`, painted in `valley-lands.ts`) has four lights (`valley-hours.ts`): dawn,
  day, sunset and night. It follows the clock, or stays at one. Typing carries one through it.
- At sunset and at night `data-light="dim"` on the page makes the glass whiter
  (`styles/background.css`), so that what is written on it stays clear.
- **Typing never waits for it:** `pace.ts` shows it less often where showing it is slow. It rests while a
  game, which has its own scene, is played.
- With the computer's setting for little motion it is a picture.

## Fonts

A learner chooses two in the settings, one for the texts to type and one for the interface
(`FontPicker.vue`). They are the fonts Madar offers, from the same packages, all built in
(`styles/fonts-to-choose.css`). `domain/fonts.ts` turns the choice into CSS variables
(`--font-letters`, `--font-text`, `--font-title`), which `use-fonts.ts` puts on the page.

- **The keyboard never changes:** its keys use `--font-keys` and `--font-key-names`, which nobody
  sets, and the app's name uses `--font-brand`.
- `size-adjust` brings the fonts near one another in size and width, so that every page still fits its
  window. A new font needs a value there; `tests/e2e/fonts.spec.ts` tries every font on every page.

## Icons

`assets/icons/icons.ts` holds the shapes, from Lucide (ISC licence, kept beside them), and
`AppIcon.vue` draws one. To add an icon, copy its shapes from lucide.dev into that file. An icon says
nothing to a screen reader, so its button needs a name.

## The side panel

`stores/panel-store.ts` knows which panel is open; `components/panels/SidePanel.vue` shows it in a
`<dialog>`. While it is open the practice hears no keys (`use-typing-keys.ts`).

To add a panel: write its component in `components/panels/`, and name it in `SidePanel.vue`,
`panel-store.ts` and `AppHeader.vue`.

**Progress** (`components/progress/`, rules in `domain/progress/`) is the wide panel. It has the mean
speed and accuracy of each day, and the learner's keyboard with every key coloured by how it goes.

- Everything follows the period chosen (two weeks, three months, or all), but for the path's bar and
  the weak keys, which are always the last two weeks' (`weak-keys.ts`).
- Time runs from right to left in the charts, as the page is read. To turn it, change `xOf` in
  `domain/progress/chart.ts`, and the arrow keys and the dates under the chart in `DayChart.vue`.
- A key's level (`key-state.ts`): its accuracy against mastery's mark, or its time against the
  learner's own usual key. A key pressed fewer than ten times has none.
- Each measure is one colour growing stronger. The same numbers are in the tables below.

The sounds have a panel of their own: `docs/SOUNDS.md`.

## The learner's choices

Theme, size of text and marks of mastery are kept together (`Learner.choices`, `CHOICES` in
`shared/learning.ts`). To add one of this kind: its values there, and its place in `SettingsPanel.vue`.

- **Themes** (`styles/themes.css`) change only the colours, by the variables of `base.css`:
  `--green` is the theme's own colour whatever it is, `--shade` what faint fills are made of,
  `--shadow` what shadows are made of, `--sheet` what things are written on. At night the last three
  part ways. **Never write a colour in a stylesheet** where one of these will do, or the night theme
  breaks there. The stars have their colours in `scenery/star-colours.ts`.
- **The keyboard keeps its own colours** in every theme (the top of `keyboard.css`), and so do the scenes
  of the games.
- `tests/e2e/look.spec.ts` measures that what is written stands out enough (4.5 to 1) in every theme.
- **The size of the texts** (`domain/text-size.ts`) is only for what is typed. Large letters make shorter
  pages, so that everything still fits; in a very low window they grow less.
- **The marks** are in `docs/TYPING.md`.

## The language

The interface is Arabic or English (`Learner.choices.language`); what is typed is always Arabic. A new
learner gets the language on the screen, and the list of learners is in that of the one here last.

- **`t` (`src/strings/index.ts`) is always the set chosen now**, so the words change at once. The English
  set is typed by the Arabic one: a missing string fails the typecheck, and `tests/unit/strings.test.ts`
  refuses one left in Arabic.
- **The page turns with it:** `use-look.ts` sets `lang` and `dir` on `<html>`. Write styles with
  `inline-start` / `inline-end`; where a side has to be named, use `:dir(ltr)`. Lines to type, the
  games' words and the letters of a lesson carry `dir="rtl"` themselves.
- **Time in the charts** runs the way the page is read, and so do their arrow keys.
- **The desktop app's own menus and messages** (`electron/strings.ts`) take the language when it starts.
- `tests/e2e/language.spec.ts` looks for Arabic left on the page and for anything that doesn't fit.

## The glass of the lesson cards

A slider under the themes, `choices.clearness`: 0 solid, 50 as it comes, 100 nearly clear. `domain/card-glass.ts`
turns it into three CSS variables, set by `use-look.ts` and used in `styles/card-glass.css`, for the path page
alone: its cards, their chapters and the column beside them. In the middle nothing differs from the glass
of the themes. Over a dim valley it stays whiter however clear it is chosen, and on clear glass the
fainter words darken, so that all can be read. A computer set to less transparency has plain sheets.

## «حول بَنان»

`AboutPanel.vue`, opened from the app's name in the bar, from the help, and from the desktop app's own menu
(`use-app-menu.ts`; the main process only asks the page to show it). Its words are in `strings/ar-about.ts`: when a
text from a new book is added, name its author there too. The fonts' names are in `app-info.ts`; the desktop
apps carry their licences and the icons' in `licences/`.

## Birds and fish

Under the background in the settings, each «بلا», «قليلة» or «كثيرة» (`choices.birds`, `choices.fish`); there are none
until the learner chooses. They are silhouettes in the colours of each hour (`valley-hours.ts`), without
features, and are where the time says: nothing about them is kept from one picture to the next.

- **Birds** (`scenery/birds.ts`) cross in flocks, far ones in a wedge between the sky and the mountains, near ones
  over the lake. Over the stars they are of the stars' own glass, and follow the theme.
- **Fish** (`scenery/fish.ts`) swim under the lake, and one leaps now and then. The stars have no water, so there
  the choice isn't shown.
- With them the background is shown 30 times a second, not 20 (`isLively`): wings look stiff otherwise. A slow
  computer still shows it less often (`pace.ts`), and one set to little motion shows them standing still.
