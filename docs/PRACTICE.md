# The practice screen

`App.vue` shows the learners, the lessons, the practice or its result, whichever fits the stores.

- **`stores/practice-store.ts`** holds the lines, one typing session a line, the key pressed by
  mistake and the result. `press` is the only way in.
- **`composables/use-typing-keys.ts`** listens to the physical keyboard. Shortcuts with ⌘ or Ctrl
  are left to the computer, and a key held down is not typed again and again.
- **`PracticeText.vue`** colours the line in runs (`domain/typing/text-runs.ts`). Letters that look
  the same share a run, and a mark stays with its letter. An end-to-end test checks that the
  colours don't break the joins between letters.
- **The result page** goes on with Enter. No button there is focused, so that a learner who is still
  typing doesn't press one with Space.

## The keyboard on the screen

It will be redrawn to look more natural and real. Everything about its look is in
`components/keyboard/` and `styles/keyboard.css`; a new drawing only has to accept `KeyboardProps`
(`keyboard-props.ts`), and to mark each key with `data-code` and the next one with `next`, which the
end-to-end tests read.
