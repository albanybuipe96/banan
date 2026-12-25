# The practice screen

`App.vue` shows the learners, the lessons, the practice or its result, whichever fits the stores.

- **`stores/practice-store.ts`** holds the lines, one typing session a line, the key pressed by
  mistake and the result. `press` is the only way in.
- **`composables/use-typing-keys.ts`** listens to the physical keyboard. Shortcuts with ⌘ or Ctrl
  are left to the computer, and a key held down is not typed again and again.
- **`PracticeText.vue`** colours the line in runs (`domain/typing/text-runs.ts`). Letters that look
  the same share a run, and a mark stays with its letter. An end-to-end test checks that the
  colours don't break the joins between letters.
- **The clock** (`PracticeTimer.vue`, `domain/typing/stopwatch.ts`) starts with the first key and stops
  with the last. While it is paused no key types; Enter or the button goes on. It pauses by itself
  when a side panel opens or the window is out of sight. Beginning again keeps the same text. Speed
  doesn't come from this clock (`docs/TYPING.md`), and a pause never lowers it. An essay that is kept
  keeps its time.
- **The result page** goes on with Enter. No button there is focused, so that a learner who is still
  typing doesn't press one with Space.

## The keyboard on the screen

A whole keyboard, as on the desk: every key in its place and of its size, Mac or Windows, going down
with the real one.

- **`domain/keyboard/key-rows.ts`** has the rows: each key's `KeyboardEvent.code`, its width, and the
  word on it if it types nothing. Every row is 15 keys wide. The keys are laid out as on American
  keyboards; European ones differ a little (a tall Return, a key beside the left Shift).
- **`domain/keyboard/hands.ts`** says what each hand does: rests, presses a key, or holds Shift for
  the other. `HandsView.vue` shows the picture of it, very see-through (`handsOpacity`), so that
  the letters are read through the hands. How the pictures are made is in [HANDS.md](HANDS.md).
- **`KeyCap.vue`** is one key: what it types, what it types with Shift above, and its Latin letter.
  What isn't learned yet is written faintly. The key to press shows only what it is to type, above
  the fingertip.
- **`composables/use-pressed-keys.ts`** hears the real keys go down and up.
- All sizes are in `--u` (`styles/keyboard.css`), a key's width, which follows the window.

In the settings the learner can hide the hands, make them fainter still, and hide the Latin letters
(`learner.keyboard`). Without
the hands, a line of colour under each learned key tells its finger.

The end-to-end tests find a key by `data-code`, the one to press by `.next`, and Shift by `.held`.
