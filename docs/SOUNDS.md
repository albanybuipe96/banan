# Sounds

`components/panels/SoundPanel.vue`, opened from the bar. What is chosen is saved with the learner
(`Sounds` in `shared/learning.ts`).

## The keys

- **`domain/sounds/key-sounds.ts`** works the sounds out: there are no recordings. Each is a few
  layers, bursts of noise and tones that die away. To add one, add its layers to `KEY_SOUNDS`, its
  name to `KeySoundId` and to `strings/ar-sounds.ts`; the panel and the tests take it from there.
- `pitchOf` makes each key a little different and large keys deeper.
- **`audio/key-player.ts`** plays them through Web Audio, which starts at once.
- **`composables/use-key-sounds.ts`** listens while a practice is on the screen. Nothing is heard
  while it is paused, or for shortcuts.

## The music

**The app comes with no music, and none may be put in this repository:** it is public, and recordings
belong to those who made them. The learner adds files of his own.

- **`storage/music-storage.ts`** keeps the files in IndexedDB (`banan-music`), on the desktop too, where
  it lies in the app's data folder. They belong to the computer, not to one learner. `npm run dev` is
  another address to the browser inside Electron, so it has a list of its own.
- **`audio/measure-track.ts`** opens each file once, when it is added. One that can't be opened is
  refused by name. It also measures the loudness, so that every track plays about as loud as the
  others (`domain/sounds/loudness.ts`).
- **`composables/use-music.ts`** plays them in turn behind every page, and waits while the window is
  hidden. A browser allows no sound before the first click or key; the desktop app allows it at once
  (`autoplayPolicy` in `electron/main-window.ts`).
