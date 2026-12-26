/**
 * What is remembered: the learners, what each has done, and who was here last. Used by the page
 * and by the desktop app's database, so both agree on its shape.
 */

import type { GamesTuning } from './game-tuning'

/** `mac` has the letters where a PC has them, `mac-apple` where Apple has them. */
export type LayoutId = 'mac' | 'mac-apple' | 'windows'

/** How a learner wants the keyboard on the screen. */
export interface KeyboardLook {
  /** Hands drawn over the keys, showing the finger to use. */
  hands: boolean
  /** How much fainter the hands are than they come: 0 as they come, 100 barely there. */
  faintness: number
  /** The Latin letters printed beside the Arabic ones. */
  latin: boolean
}

export const DEFAULT_KEYBOARD_LOOK: KeyboardLook = {
  hands: true,
  faintness: 0,
  latin: true,
}

/** The fonts of the family's apps, by the names Madar saves them with. */
export type FontId =
  | 'amiri'
  | 'aref-ruqaa'
  | 'ibm-plex-sans-arabic'
  | 'el-messiri'
  | 'katibeh'
  | 'scheherazade-new'
  | 'noto-kufi-arabic'
  | 'reem-kufi'
  | 'noto-naskh-arabic'
  | 'markazi-text'
  | 'alkalami'
  | 'ruwudu'

/** What a learner reads in. The keyboard on the screen keeps its own fonts. */
export interface Fonts {
  /** The letters being learned and the texts to type. */
  texts: FontId
  /** The rest of the app; `own` is as it comes, with titles in Amiri. */
  interface: FontId | 'own'
}

export const DEFAULT_FONTS: Fonts = { texts: 'amiri', interface: 'own' }

/** How a pressed key sounds. */
export type KeySoundId = 'soft' | 'mechanical' | 'typewriter' | 'wood' | 'drop' | 'none'

/** What a learner hears. The music itself is the computer's, not the learner's. */
export interface Sounds {
  keys: KeySoundId
  /** 0 to 100. */
  keysVolume: number
  music: boolean
  musicVolume: number
}

/** Music is on, but there is none until the learner adds some. */
export const DEFAULT_SOUNDS: Sounds = {
  keys: 'soft',
  keysVolume: 70,
  music: true,
  musicVolume: 50,
}

/** What is behind the app: the family's stars, or the valley as the clock goes or at one hour. */
export type BackgroundId = 'stars' | 'clock' | 'dawn' | 'day' | 'dusk' | 'night'
export const BACKGROUNDS: readonly BackgroundId[] = [
  'stars',
  'clock',
  'dawn',
  'day',
  'dusk',
  'night',
]
export const DEFAULT_BACKGROUND: BackgroundId = 'stars'

export type ThemeId = 'green' | 'lapis' | 'wine' | 'night'
export type TextSize = 'small' | 'usual' | 'large'
/** How much mastery asks for. */
export type MarksLevel = 'gentle' | 'usual' | 'strict'

export type LanguageId = 'ar' | 'en'

/** How many birds or fish live in the background. */
export type LifeAmount = 'none' | 'few' | 'many'
const LIFE_AMOUNTS: readonly LifeAmount[] = ['none', 'few', 'many']

/** Smaller choices, kept together. */
export interface Choices {
  theme: ThemeId
  textSize: TextSize
  marks: MarksLevel
  /** Of the interface: what is typed is always Arabic. */
  language: LanguageId
  /** How clear the glass of the lesson cards is: 0 solid, 50 as it comes, 100 nearly not there. */
  clearness: number
  birds: LifeAmount
  /** In the valley's lake: the stars have no water. */
  fish: LifeAmount
}
export const CHOICES: { readonly [Name in keyof Choices]: readonly Choices[Name][] } = {
  theme: ['green', 'lapis', 'wine', 'night'],
  textSize: ['small', 'usual', 'large'],
  marks: ['gentle', 'usual', 'strict'],
  language: ['ar', 'en'],
  clearness: Array.from({ length: 21 }, (_, index) => index * 5),
  birds: LIFE_AMOUNTS,
  fish: LIFE_AMOUNTS,
}
export const DEFAULT_CHOICES: Choices = {
  theme: 'green',
  textSize: 'usual',
  marks: 'usual',
  language: 'ar',
  clearness: 50,
  birds: 'none',
  fish: 'none',
}

export interface Learner {
  id: string
  name: string
  /** The keyboard this learner types on. */
  layout: LayoutId
  keyboard: KeyboardLook
  fonts: Fonts
  sounds: Sounds
  background: BackgroundId
  choices: Choices
  games: GamesTuning
  /**
   * What is before this lesson is open, whatever the attempts say: the placement test put the learner
   * here, or the marks were made stricter when they had come so far. 1 at first.
   */
  startsAt: number
  /** When the learner was added (ISO date and time). */
  createdAt: string
}

/** One practice carried to its end. */
export interface Attempt {
  learnerId: string
  /** What was practised (`partId` in src/domain/path/lessons.ts). */
  part: string
  /** The share of right presses, 0 to 1. */
  accuracy: number
  /** Words a minute. */
  speed: number
  /** When it ended (ISO date and time). */
  at: string
}

/** How typing one character went, added up. */
export interface KeyTotals {
  presses: number
  slips: number
  /** Milliseconds spent finding it. */
  time: number
}

/** A learner's totals for one character on one day, so that old slips can be left behind. */
export interface KeyDay extends KeyTotals {
  learnerId: string
  character: string
  /** The learner's own date, as 2026-12-24. */
  day: string
}

/** A text the learner brought, to practise on. */
export interface OwnText {
  id: string
  learnerId: string
  title: string
  /** As it was pasted. */
  text: string
  /** Whether its tashkīl and taṭwīl are typed too. */
  withMarks: boolean
  /** How far the learner has typed it, in words. */
  place: number
  createdAt: string
}

export type GameId = 'rain' | 'chain' | 'memory' | 'race' | 'journey'

/** A game played to its end. */
export interface GameScore {
  learnerId: string
  game: GameId
  /** What it counts differs from game to game. */
  score: number
  /** When it ended (ISO date and time). */
  at: string
}

export interface LearningData {
  learners: Learner[]
  attempts: Attempt[]
  keyDays: KeyDay[]
  texts: OwnText[]
  scores: GameScore[]
  /** The learner to welcome back when the app opens. */
  lastLearnerId: string | null
}

/** A finished practice, as it is saved: the attempt and what it adds to its keys' totals. */
export interface FinishedPractice {
  attempt: Attempt
  keys: KeyDay[]
}

export const nothingSaved = (): LearningData => ({
  learners: [],
  attempts: [],
  keyDays: [],
  texts: [],
  scores: [],
  lastLearnerId: null,
})
