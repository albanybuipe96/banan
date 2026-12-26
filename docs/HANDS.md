# The typing hands

The hands over the keyboard are pictures of a hand modelled in three dimensions: ours, made by a
small program in `tools/hands`. There is one for each key, for each Shift, for Backspace, and for each hand at rest
(52 in `src/assets/hands`, about 1 MB together), and the app shows the two it needs.

## How they are made

`node tools/hands/render.mjs` (about seven minutes; it needs gcc, and Python with Pillow) renders
them all again. The app and its tests don't need it: the pictures are committed.

- **`hand.c`** is the hand. Its bones have real proportions (`BONES`, `SIZES`, `KNUCKLES`; 1 is a
  key's width, 19 mm). For each key it works out how the hand stands (`standFor`, below), then how the
  joints bend for each fingertip to reach its place (`bend`). Skin joins the bones smoothly, and
  folds, tendons and nails are added for the light to find (`relief`). The finger that types is
  tinted gold. It is seen a little from the typist's side, as one sees one's own hands.
- **`render.mjs`** reads from the app's own code where the keys are and which finger types each, runs
  the program, and saves the pictures as WebP.

## How the hand reaches

**A finger can't grow: it reaches a far key because the palm goes there.** `standFor` looks for the place and
turn of the wrist that strain the hand least (`strain`):

- the finger that types comes to its key at a natural bend, never stretched to its whole length or curled
  up (`LONGEST`, `TYPING_SHORTEST`), nor turned further aside than a finger goes (`SPREAD`);
- the others stay where they lie, as far as the hand lets them. The index, on the key with the ridge, and
  the thumb, on the space bar, matter most (`STAYS`): they keep the hand's place. The thumb may slide
  along its bar. The ring and middle fingers are carried along, a little above the keys;
- fingers keep their order, and never cross (`APART`);
- the wrist bends, and the forearm turns only half as much as the hand.

Backspace is the one key too far for the index to stay. With `SAY=1` the program prints how each hand
stands. `tests/e2e/hands.spec.ts` looks at the pictures themselves: the finger is on its key, and the
hand keeps its place.

## Changing them

- **How see-through they are** is the learner's choice, from `most` to `least` in `OPACITY`
  (`domain/keyboard/hands.ts`): as they come, down to barely there.
- **The skin's colour** is at the top of `paint` in `hand.c`; **the size of the hand** is `S`.
- If a key moves or changes finger, render again. The tests fail until you do.
