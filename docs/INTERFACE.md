# The look, the bar and the side panel

What the look is and why is in `docs/PLAN.md`, section 5.

## Glass

- The colours and the glass itself are variables in `styles/base.css` (`--glass…`). A new look, or
  the night one, begins there.
- `AppBackdrop.vue` draws the stars that the glass is held up to. Without something behind it, glass
  is only a pale box.
- **Blur is costly.** Only large sheets have it (`.glass-page`, `.chapter`, `.keyboard`, the bar, the
  side panel). Tiles on a sheet are lighter, with no `backdrop-filter`.
- **No page scrolls** in the desktop window, down to its smallest size. The path page shares out the
  height it has (`styles/path.css`): the lessons stand in rows of five, so `CHAPTERS` keeps its
  chapters in fives. Sizes on a lesson's tile follow the tile (`cqh`, `cqw`). In a window smaller
  than the app allows, on a phone or when zoomed far in, it scrolls.
- The practice page must fit its window without scrolling, down to 1000 × 670: an end-to-end test
  checks it.

## Icons

`assets/icons/icons.ts` holds the shapes, from Lucide (ISC licence, kept beside them), and
`AppIcon.vue` draws one. To add an icon, copy its shapes from lucide.dev into that file. An icon says
nothing to a screen reader, so its button needs a name.

## The side panel

`stores/panel-store.ts` knows which panel is open; `components/panels/SidePanel.vue` shows it in a
`<dialog>`. While it is open the practice hears no keys (`use-typing-keys.ts`).

To build one of the parts still to come: write its component in `components/panels/`, and put it in
the place of `ComingPanel` in `SidePanel.vue`.

**Themes** are only a name in the settings so far (they take in the night look). They will be other
values for the variables in `styles/base.css` and other colours for the backdrop's stars.
