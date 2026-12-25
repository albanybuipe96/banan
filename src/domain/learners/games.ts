/** What the games know of a learner: the scores, and the pace to begin from. */
import type { Attempt, GameScore, LearningData } from '../../../shared/learning'
import { LAST_CITY } from '../games/cities'
import { CHARACTERS_IN_A_WORD } from '../typing/results'
import { isInWords } from './summary'

export const withScore = (data: LearningData, score: GameScore): LearningData => ({
  ...data,
  scores: [...data.scores, score],
})

/** The city to set off from: the last one reached, and the first again after the whole journey. */
export function cityReached(all: readonly GameScore[], learnerId: string | null): number {
  const last = all.filter((one) => one.game === 'journey' && one.learnerId === learnerId).at(-1)
  return last && last.score < LAST_CITY ? last.score : 0
}

/** In characters a second. */
const USUAL_PACE = 1
const SLOWEST = 0.6
const FASTEST = 12
const PRACTICES = 10

/** How fast the learner typed words lately; a beginner's pace before the first. */
export function paceOf(all: readonly Attempt[], learnerId: string | null): number {
  const lately = all
    .filter((attempt) => attempt.learnerId === learnerId && isInWords(attempt))
    .slice(-PRACTICES)
  if (!lately.length) return USUAL_PACE
  const speed = lately.reduce((sum, attempt) => sum + attempt.speed, 0) / lately.length
  return Math.min(Math.max((speed * CHARACTERS_IN_A_WORD) / 60, SLOWEST), FASTEST)
}
