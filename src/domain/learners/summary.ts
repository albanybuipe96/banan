/** A learner's practices in a few numbers. */
import type { Attempt } from '../../../shared/learning'
import { localDay } from '../dates'

export interface Summary {
  practices: number
  /** Words a minute, in words or texts. */
  bestSpeed: number
  /** The mean; 0 before the first practice. */
  accuracy: number
}

/** Letters alone are not a fair measure of speed. */
export const isInWords = ({ part }: Attempt): boolean =>
  !part.endsWith('-keys') && !part.endsWith('-review')

/** @param since a day, as 2026-12-24; an empty text for all of them. */
export function summaryOf(all: readonly Attempt[], learnerId: string | null, since = ''): Summary {
  const own = all.filter(
    (attempt) => attempt.learnerId === learnerId && localDay(new Date(attempt.at)) >= since,
  )
  const sum = own.reduce((total, { accuracy }) => total + accuracy, 0)
  return {
    practices: own.length,
    bestSpeed: Math.max(0, ...own.filter(isInWords).map(({ speed }) => speed)),
    accuracy: own.length ? sum / own.length : 0,
  }
}
