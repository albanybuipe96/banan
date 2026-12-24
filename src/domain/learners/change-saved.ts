/**
 * What each save does to the data. The stores use these for what is on the screen, and the web
 * version for what it keeps; the desktop app's database does the same in SQL
 * (electron/library/learning.ts), which a test compares.
 */
import type { FinishedPractice, KeyDay, Learner, LearningData } from '../../../shared/learning'
import { addTotals } from '../typing/results'

export function withLearner(data: LearningData, learner: Learner): LearningData {
  const known = data.learners.some(({ id }) => id === learner.id)
  return {
    ...data,
    learners: known
      ? data.learners.map((other) => (other.id === learner.id ? learner : other))
      : [...data.learners, learner],
  }
}

export function withoutLearner(data: LearningData, id: string): LearningData {
  const isOther = (item: { learnerId: string }) => item.learnerId !== id
  return {
    learners: data.learners.filter((learner) => learner.id !== id),
    attempts: data.attempts.filter(isOther),
    keyDays: data.keyDays.filter(isOther),
    lastLearnerId: data.lastLearnerId === id ? null : data.lastLearnerId,
  }
}

const sameKeyDay = (a: KeyDay, b: KeyDay) =>
  a.learnerId === b.learnerId && a.character === b.character && a.day === b.day

export function withPractice(data: LearningData, practice: FinishedPractice): LearningData {
  const keyDays = [...data.keyDays]
  for (const key of practice.keys) {
    const index = keyDays.findIndex((other) => sameKeyDay(other, key))
    if (index < 0) keyDays.push(key)
    else keyDays[index] = { ...key, ...addTotals(keyDays[index], key) }
  }
  return { ...data, attempts: [...data.attempts, practice.attempt], keyDays }
}
