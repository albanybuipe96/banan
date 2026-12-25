# The typing hands

The hands over the keyboard are pictures of a hand modelled in three dimensions: ours, made by a
small program in `tools/hands`. There is one for each key, for each Shift, for Backspace, and for each hand at rest
(52 in `src/assets/hands`, about 1 MB together), and the app shows the two it needs.

## How they are made

`node tools/hands/render.mjs` (about seven minutes; it needs gcc, and Python with Pillow) renders
them all again. The app and its tests don't need it: the pictures are committed.

- **`hand.c`** is the hand. Its bones have real proportions (`BONES`, `SIZES`, `KNUCKLES`; 1 is a
  key's width, 19 mm). For each key it works out how the joints bend for the fingertip to reach it
  (`bend`), while the whole hand goes part of the way (`pose`). Skin joins the bones smoothly, and
  folds, tendons and nails are added for the light to find (`relief`). The finger that types is
  tinted gold. It is seen a little from the typist's side, as one sees one's own hands.
- **`render.mjs`** reads from the app's own code where the keys are and which finger types each, runs
  the program, and saves the pictures as WebP.

## Changing them

- **How see-through they are** is the learner's choice, from `most` to `least` in `OPACITY`
  (`domain/keyboard/hands.ts`): as they come, down to barely there.
- **The skin's colour** is at the top of `paint` in `hand.c`; **the size of the hand** is `S`.
- If a key moves or changes finger, render again. A test compares the pictures with the keys the
  hands can reach, but it can't see that a key has moved.
