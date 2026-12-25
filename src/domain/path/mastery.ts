/** When a part is mastered, and which parts that opens. */
import type { Attempt } from '../../../shared/learning'
import type { TypingResult } from '../typing/results'
import { isOptional, partId, type LessonPart, type PartKind } from './lessons'

export interface MasteryMarks {
  accuracy: number
  /** Words a minute; 0 when speed isn't asked for. */
  speed: number
}

export const MASTERY_MARKS: Readonly<Record<PartKind, MasteryMarks>> = {
  keys: { accuracy: 0.95, speed: 0 },
  words: { accuracy: 0.95, speed: 12 },
  review: { accuracy: 0.95, speed: 0 },
  sentences: { accuracy: 0.96, speed: 18 },
  paragraphs: { accuracy: 0.96, speed: 25 },
  essays: { accuracy: 0.97, speed: 30 },
  // nothing is asked of the learner's own texts
  own: { accuracy: 0, speed: 0 },
  // it has marks of its own (domain/placement/)
  placement: { accuracy: 0, speed: 0 },
}

/** The marks must be met this many times, so one lucky try is not enough. */
export const PASSES_NEEDED = 2

/** Results by part (`partId`), in the order they were made. */
export type Attempts = Readonly<Record<string, readonly TypingResult[]>>

/** One learner's results, from everybody's. */
export function attemptsOf(all: readonly Attempt[], learnerId: string | null): Attempts {
  const byPart: Record<string, TypingResult[]> = {}
  for (const { part, accuracy, speed, learnerId: id } of all) {
    if (id === learnerId) (byPart[part] ??= []).push({ accuracy, speed })
  }
  return byPart
}

export const isPass = (kind: PartKind, result: TypingResult): boolean =>
  result.accuracy >= MASTERY_MARKS[kind].accuracy && result.speed >= MASTERY_MARKS[kind].speed

/**
 * How often a part was passed. The placement test passed all that is before `startsAt`, but for the
 * tashkīl, which it doesn't ask about.
 */
export const passesOf = (part: LessonPart, attempts: Attempts, startsAt = 1): number =>
  (part.lesson < startsAt && !isOptional(part) ? PASSES_NEEDED : 0) ||
  (attempts[partId(part)] ?? []).filter((result) => isPass(part.kind, result)).length

export const isMastered = (part: LessonPart, attempts: Attempts, startsAt = 1): boolean =>
  passesOf(part, attempts, startsAt) >= PASSES_NEEDED

/** The first part not mastered yet: the one to practise now. Null when all are. */
export const currentPart = (
  parts: readonly LessonPart[],
  attempts: Attempts,
  startsAt = 1,
): LessonPart | null => parts.find((part) => !isMastered(part, attempts, startsAt)) ?? null

/** A part is open once every part before it is mastered; what is mastered stays open. */
export function isOpen(
  part: LessonPart,
  parts: readonly LessonPart[],
  attempts: Attempts,
  startsAt = 1,
): boolean {
  if (isMastered(part, attempts, startsAt)) return true
  const current = currentPart(parts, attempts, startsAt)
  return current !== null && partId(current) === partId(part)
}
