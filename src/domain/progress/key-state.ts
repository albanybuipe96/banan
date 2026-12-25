/** How each key of the keyboard goes: how often it is missed, and how long it takes to find. */
import type { KeyDay, KeyTotals } from '../../../shared/learning'
import { otherDigit } from '../arabic-digits'
import { PRESSES_TO_JUDGE } from '../drills/weak-keys'
import type { KeyboardLayout } from '../layouts/types'
import { MASTERY_MARKS } from '../path/mastery'
import { addTotals } from '../typing/results'

export type Measure = 'accuracy' | 'speed'
/** From 0, as it should be, to 3, needing the most care. */
export type Level = 0 | 1 | 2 | 3
export const LEVELS: readonly Level[] = [0, 1, 2, 3]

export interface CharacterState {
  character: string
  presses: number
  /** 0 to 1. */
  accuracy: number
  /** Milliseconds for a press. */
  time: number
}

export interface KeyState {
  characters: CharacterState[]
  /** Null when it was pressed too few times to say. */
  level: Readonly<Record<Measure, Level | null>>
}

/** Where the levels end. Accuracy: mastery's own mark first. */
const ACCURACY_STEPS = [MASTERY_MARKS.keys.accuracy, 0.9, 0.8]
/** Time: against the learner's own usual key, for a beginner's keys are all slow. */
const TIME_STEPS = [1.3, 1.8, 2.5]

export type Totals = Readonly<Record<string, KeyTotals>>

export function totalsSince(
  keyDays: readonly KeyDay[],
  learnerId: string | null,
  since: string,
): Totals {
  const totals: Record<string, KeyTotals> = {}
  for (const key of keyDays) {
    if (key.learnerId !== learnerId || key.day < since) continue
    totals[key.character] = addTotals(totals[key.character], key)
  }
  return totals
}

export const stateOf = (character: string, key: KeyTotals): CharacterState => ({
  character,
  presses: key.presses,
  accuracy: 1 - key.slips / key.presses,
  time: key.time / key.presses,
})

/** The first step the value reaches is its level. */
const levelOf = (steps: readonly number[], reaches: (step: number) => boolean): Level => {
  const index = steps.findIndex(reaches)
  return (index < 0 ? 3 : index) as Level
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)] ?? 0
}

/** The state of every key that was pressed, by its code. */
export function keyStates(layout: KeyboardLayout, totals: Totals): Record<string, KeyState> {
  const judged = Object.values(totals).filter(({ presses }) => presses >= PRESSES_TO_JUDGE)
  const usualTime = median(judged.map(({ time, presses }) => time / presses))
  const states: Record<string, KeyState> = {}
  for (const [code, { base, shift, option }] of Object.entries(layout.characters)) {
    // a digit is on the same key whether the text has ٣ or 3
    const written = new Set(
      [base, shift, option].flatMap((one) => (one ? [one, otherDigit(one)] : [])),
    )
    const own = [...written].filter((character) => character in totals)
    if (!own.length) continue
    const { presses, slips, time } = own.map((one) => totals[one]!).reduce(addTotals)
    const isJudged = presses >= PRESSES_TO_JUDGE
    states[code] = {
      characters: own.map((character) => stateOf(character, totals[character]!)),
      level: {
        accuracy: isJudged ? levelOf(ACCURACY_STEPS, (step) => 1 - slips / presses >= step) : null,
        speed: isJudged ? levelOf(TIME_STEPS, (step) => time / presses <= usualTime * step) : null,
      },
    }
  }
  return states
}
