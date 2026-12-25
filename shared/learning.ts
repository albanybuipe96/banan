/**
 * What is remembered: the learners, what each has done, and who was here last. Used by the page
 * and by the desktop app's database, so both agree on its shape.
 */

export type LayoutId = 'mac' | 'windows'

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

export interface Learner {
  id: string
  name: string
  /** The keyboard this learner types on. */
  layout: LayoutId
  keyboard: KeyboardLook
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

export interface LearningData {
  learners: Learner[]
  attempts: Attempt[]
  keyDays: KeyDay[]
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
  lastLearnerId: null,
})
