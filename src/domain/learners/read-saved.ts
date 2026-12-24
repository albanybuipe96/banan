/**
 * Checks what was read back from storage. A browser's copy can be old, edited or damaged; what
 * makes sense is kept, and the rest is left out rather than stopping the app.
 */
import {
  nothingSaved,
  type Attempt,
  type KeyDay,
  type Learner,
  type LearningData,
} from '../../../shared/learning'

type Fields = Record<string, unknown>

const isText = (value: unknown): value is string => typeof value === 'string' && value !== ''
const isCount = (value: unknown): value is number => Number.isFinite(value) && Number(value) >= 0
const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null

const isLearner = (value: Fields): boolean =>
  isText(value.id) &&
  isText(value.name) &&
  isText(value.createdAt) &&
  (value.layout === 'mac' || value.layout === 'windows')

const isAttempt = (value: Fields): boolean =>
  isText(value.part) && isText(value.at) && isCount(value.accuracy) && isCount(value.speed)

const isKeyDay = (value: Fields): boolean =>
  isText(value.character) &&
  isText(value.day) &&
  isCount(value.presses) &&
  isCount(value.slips) &&
  isCount(value.time)

const listOf = <T>(value: unknown, isRight: (item: Fields) => boolean): T[] =>
  (Array.isArray(value) ? value.filter(isFields).filter(isRight) : []) as T[]

export function readSaved(value: unknown): LearningData {
  if (!isFields(value)) return nothingSaved()
  const learners = listOf<Learner>(value.learners, isLearner)
  const isKnown = (id: unknown) => learners.some((learner) => learner.id === id)
  return {
    learners,
    attempts: listOf<Attempt>(value.attempts, (item) => isAttempt(item) && isKnown(item.learnerId)),
    keyDays: listOf<KeyDay>(value.keyDays, (item) => isKeyDay(item) && isKnown(item.learnerId)),
    lastLearnerId: isKnown(value.lastLearnerId) ? (value.lastLearnerId as string) : null,
  }
}
