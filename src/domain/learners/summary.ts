/** A learner's practices in a few numbers. */
import type { Attempt } from '../../../shared/learning'

export interface Summary {
  practices: number
  /** Words a minute, in words or texts: letters alone are not a fair measure of speed. */
  bestSpeed: number
  /** Null before the first practice. */
  lastAccuracy: number | null
}

export function summaryOf(all: readonly Attempt[], learnerId: string | null): Summary {
  const own = all.filter((attempt) => attempt.learnerId === learnerId)
  const inWords = own.filter(({ part }) => !part.endsWith('-keys') && !part.endsWith('-review'))
  return {
    practices: own.length,
    bestSpeed: Math.max(0, ...inWords.map((attempt) => attempt.speed)),
    lastAccuracy: own.at(-1)?.accuracy ?? null,
  }
}
