import type { MasteryMarks } from '@/domain/path/mastery'

export const panels = {
  tools: 'Tools',
  close: 'Close',
  titles: {
    progress: 'Your progress',
    texts: 'My texts',
    games: 'Games',
    certificates: 'Certificates',
    help: 'Help',
    sound: 'Sounds',
    settings: 'Settings',
    account: 'Learner',
    about: 'About Banan',
  },

  keyboardLooks: { hands: 'Show the hands', latin: 'Latin letters on the keys' },
  handsFaintness: 'How see-through the hands are',
  handsClearer: 'Clearer',
  handsFainter: 'Fainter',
  birds: 'Birds in the sky',
  fish: 'Fish in the water',
  lifeAmounts: { none: 'None', few: 'A few', many: 'Many' },
  theme: 'Theme',
  themes: { green: 'Green', lapis: 'Lapis', wine: 'Wine', night: 'Night' },
  cardsClearness: 'How clear the lesson cards are',
  cardsSolid: 'Solid',
  cardsClear: 'Clear',
  textSize: 'Size of the text you type',
  textSizes: { small: 'Smaller', usual: 'Usual', large: 'Larger' },
  marks: 'Marks of mastery',
  marksLevels: { gentle: 'Gentler', usual: 'Usual', strict: 'Stricter' },
  marksHint: (accuracy: string, speed: string) =>
    `Words: ${accuracy} accuracy at ${speed}. What you have mastered stays open.`,
  background: 'Behind the page',
  backgrounds: {
    stars: 'Stars',
    clock: 'Valley, by the clock',
    dawn: 'Valley at dawn',
    day: 'Valley by day',
    dusk: 'Valley at sunset',
    night: 'Valley by night',
  },
  language: 'Language of the app',
  fonts: 'Fonts',
  fontsHint: 'The letters on the keyboard don’t change.',
  fontFor: { texts: 'Font of the texts', interface: 'Font of the app' },
  ownFont: 'As it comes',
  fontSample: 'أبجد هوّز حطّي',

  help: (words: MasteryMarks, passes: number) => [
    {
      title: 'Place your fingers',
      text: 'Your index fingers go on ب and ت, where you feel the small bumps, and the others beside them. Come back to your place after every key.',
    },
    {
      title: 'Look at the screen',
      text: 'The keyboard drawn there shows you the key and the finger, so there is no need to look at your hands.',
    },
    {
      title: 'How is a part mastered?',
      text: `Reach ${Math.round(words.accuracy * 100)}% accuracy ${passes === 2 ? 'twice' : `${passes} times`}, and in words a speed of ${words.speed} words a minute too. Then what is after it opens.`,
    },
    {
      title: 'Useful keys',
      text: 'Enter takes you to the next practice, and Esc takes you back to the path.',
    },
  ],
}
