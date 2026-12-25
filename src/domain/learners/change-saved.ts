/**
 * What each save does to the data. The stores use these for what is on the screen, and the web
 * version for what it keeps; the desktop app's database does the same in SQL
 * (electron/library/learning.ts), which a test compares.
 */
import type {
  FinishedPractice,
  KeyDay,
  Learner,
  LearningData,
  OwnText,
} from '../../../shared/learning'
import { addTotals } from '../typing/results'

/** The list with the item in the place of the one with its id, or at the end. */
const withItem = <T extends { id: string }>(items: readonly T[], item: T): T[] =>
  items.some(({ id }) => id === item.id)
    ? items.map((other) => (other.id === item.id ? item : other))
    : [...items, item]

export const withLearner = (data: LearningData, learner: Learner): LearningData => ({
  ...data,
  learners: withItem(data.learners, learner),
})

export const withText = (data: LearningData, text: OwnText): LearningData => ({
  ...data,
  texts: withItem(data.texts, text),
})

export const withoutText = (data: LearningData, id: string): LearningData => ({
  ...data,
  texts: data.texts.filter((text) => text.id !== id),
})

export function withoutLearner(data: LearningData, id: string): LearningData {
  const isOther = (item: { learnerId: string }) => item.learnerId !== id
  return {
    learners: data.learners.filter((learner) => learner.id !== id),
    attempts: data.attempts.filter(isOther),
    keyDays: data.keyDays.filter(isOther),
    texts: data.texts.filter(isOther),
    scores: data.scores.filter(isOther),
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
