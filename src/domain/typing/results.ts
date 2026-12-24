/** Accuracy and speed, from a session or several together. */
import type { KeyTotals } from '../../../shared/learning'
import type { TypingSession } from './session'

export interface TypingResult {
  /** The share of presses that were right, 0 to 1. */
  accuracy: number
  /** Words a minute, a word being five characters (the usual measure, fair to long words). */
  speed: number
}

export const CHARACTERS_IN_A_WORD = 5
const MINUTE = 60_000

export function resultOf(sessions: readonly TypingSession[]): TypingResult {
  const sum = (count: (session: TypingSession) => number) =>
    sessions.reduce((total, session) => total + count(session), 0)
  const right = sum((session) => session.rightPresses)
  const presses = right + sum((session) => session.wrongPresses)
  const minutes = sum((session) => session.time) / MINUTE
  // the clock starts with the first press of each text, so that character took no time
  const timedCharacters = sum((session) => Math.max(session.position - 1, 0))
  return {
    accuracy: presses ? right / presses : 1,
    speed: minutes ? timedCharacters / CHARACTERS_IN_A_WORD / minutes : 0,
  }
}

/** How each character went, added up over several sessions. */
export function keyTotalsOf(sessions: readonly TypingSession[]): Record<string, KeyTotals> {
  const totals: Record<string, KeyTotals> = {}
  for (const session of sessions) {
    for (const [character, key] of Object.entries(session.keys)) {
      totals[character] = addTotals(totals[character], key)
    }
  }
  return totals
}

export const addTotals = (a: KeyTotals | undefined, b: KeyTotals): KeyTotals => ({
  presses: (a?.presses ?? 0) + b.presses,
  slips: (a?.slips ?? 0) + b.slips,
  time: (a?.time ?? 0) + b.time,
})

/** The characters with the most slips for their presses, worst first. */
export const weakestKeys = (totals: Readonly<Record<string, KeyTotals>>, count: number): string[] =>
  Object.entries(totals)
    .filter(([character, key]) => key.slips > 0 && character !== ' ')
    .sort(([, a], [, b]) => b.slips / b.presses - a.slips / a.presses)
    .slice(0, count)
    .map(([character]) => character)
