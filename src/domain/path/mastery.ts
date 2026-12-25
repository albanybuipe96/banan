/** When a part is mastered, and which parts that opens. */
import type { Attempt, MarksLevel } from '../../../shared/learning'
import type { TypingResult } from '../typing/results'
import { isOptional, partId, type LessonPart, type PartKind } from './lessons'

export interface MasteryMarks {
  accuracy: number
  /** Words a minute; 0 when speed isn't asked for. */
  speed: number
}

export type Marks = Readonly<Record<PartKind, MasteryMarks>>

/** The usual marks. */
export const MASTERY_MARKS: Marks = {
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

/** What each level asks for beside the usual: more accuracy, and a share of the speed. */
const LEVELS: Readonly<Record<MarksLevel, MasteryMarks>> = {
  gentle: { accuracy: -0.05, speed: 0.6 },
  usual: { accuracy: 0, speed: 1 },
  strict: { accuracy: 0.02, speed: 1.5 },
}

export function marksFor(level: MarksLevel): Marks {
  const { accuracy, speed } = LEVELS[level]
  const change = (usual: MasteryMarks): MasteryMarks => ({
    // rounded: 0.97 + 0.02 is not quite 0.99 to a computer
    accuracy: usual.accuracy && Math.round((usual.accuracy + accuracy) * 100) / 100,
    speed: Math.round(usual.speed * speed),
  })
  return Object.fromEntries(
    Object.entries(MASTERY_MARKS).map(([kind, usual]) => [kind, change(usual)]),
  ) as Record<PartKind, MasteryMarks>
}

/** What a learner's attempts are judged by. */
export interface Terms {
  /** What is before this lesson counts as passed (`Learner.startsAt`). */
  startsAt: number
  marks: Marks
}
export const USUAL_TERMS: Terms = { startsAt: 1, marks: MASTERY_MARKS }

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

export const isPass = (kind: PartKind, result: TypingResult, marks = MASTERY_MARKS): boolean =>
  result.accuracy >= marks[kind].accuracy && result.speed >= marks[kind].speed

/**
 * How often a part was passed. The placement test passed all that is before `startsAt`, but for the
 * tashkīl, which it doesn't ask about.
 */
export const passesOf = (part: LessonPart, attempts: Attempts, terms = USUAL_TERMS): number =>
  (part.lesson < terms.startsAt && !isOptional(part) ? PASSES_NEEDED : 0) ||
  (attempts[partId(part)] ?? []).filter((result) => isPass(part.kind, result, terms.marks)).length

export const isMastered = (part: LessonPart, attempts: Attempts, terms = USUAL_TERMS): boolean =>
  passesOf(part, attempts, terms) >= PASSES_NEEDED

/** The first part not mastered yet: the one to practise now. Null when all are. */
export const currentPart = (
  parts: readonly LessonPart[],
  attempts: Attempts,
  terms = USUAL_TERMS,
): LessonPart | null => parts.find((part) => !isMastered(part, attempts, terms)) ?? null

/** A part is open once every part before it is mastered; what is mastered stays open. */
export function isOpen(
  part: LessonPart,
  parts: readonly LessonPart[],
  attempts: Attempts,
  terms = USUAL_TERMS,
): boolean {
  if (isMastered(part, attempts, terms)) return true
  const current = currentPart(parts, attempts, terms)
  return current !== null && partId(current) === partId(part)
}
