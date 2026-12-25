/** A learner's practices, day by day. */
import type { Attempt } from '../../../shared/learning'
import { localDay } from '../dates'
import { isInWords } from '../learners/summary'

export interface PracticeDay {
  /** As 2026-12-24. */
  day: string
  practices: number
  /** The mean of the day's practices. */
  accuracy: number
  /** The same, in words and texts only; null on a day of keys alone. */
  speed: number | null
}

const mean = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** Oldest first; a day without practice isn't there. */
export function practiceDays(
  all: readonly Attempt[],
  learnerId: string | null,
  since: string,
): PracticeDay[] {
  const byDay = new Map<string, Attempt[]>()
  for (const attempt of all) {
    const day = localDay(new Date(attempt.at))
    if (attempt.learnerId !== learnerId || day < since) continue
    byDay.set(day, [...(byDay.get(day) ?? []), attempt])
  }
  return [...byDay]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, attempts]) => {
      const speeds = attempts.filter(isInWords).map(({ speed }) => speed)
      return {
        day,
        practices: attempts.length,
        accuracy: mean(attempts.map(({ accuracy }) => accuracy)),
        speed: speeds.length ? mean(speeds) : null,
      }
    })
}
