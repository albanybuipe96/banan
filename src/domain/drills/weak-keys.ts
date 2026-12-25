/**
 * The letters a learner still misses: those whose slips, over the last two weeks, keep them below
 * the accuracy that mastery asks for. Older slips are left behind.
 */
import type { KeyDay, KeyTotals } from '../../../shared/learning'
import { localDay } from '../dates'
import { MASTERY_MARKS } from '../path/mastery'
import { addTotals, weakestKeys } from '../typing/results'

const DAYS_REMEMBERED = 14
/** Fewer presses than this say little. */
export const PRESSES_TO_JUDGE = 10
const WEAK_KEYS_AT_ONCE = 4

function firstDayRemembered(now: Date): string {
  const day = new Date(now)
  day.setDate(day.getDate() - DAYS_REMEMBERED + 1)
  return localDay(day)
}

export function weakKeysOf(
  keyDays: readonly KeyDay[],
  learnerId: string | null,
  learned: readonly string[],
  now: Date,
): string[] {
  const since = firstDayRemembered(now)
  const totals: Record<string, KeyTotals> = {}
  for (const key of keyDays) {
    if (key.learnerId !== learnerId || key.day < since || !learned.includes(key.character)) continue
    totals[key.character] = addTotals(totals[key.character], key)
  }
  const missed = Object.entries(totals).filter(
    ([, { presses, slips }]) =>
      presses >= PRESSES_TO_JUDGE && slips / presses > 1 - MASTERY_MARKS.keys.accuracy,
  )
  return weakestKeys(Object.fromEntries(missed), WEAK_KEYS_AT_ONCE)
}
