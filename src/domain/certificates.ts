/**
 * The certificates: one for each stage of the path, and one for the whole of it. Nothing is saved for them:
 * they are read from the attempts, so one comes at the moment its stage is mastered.
 */
import type { Attempt } from '../../shared/learning'
import { isOptional, partId, partsOf, type LessonPart } from './path/lessons'
import { attemptsOf, isMastered, isPass, marksFor, PASSES_NEEDED, type Terms } from './path/mastery'

export type StageId =
  'letters' | 'signs' | 'tashkeel' | 'sentences' | 'paragraphs' | 'essays' | 'path'

/** The first and last lesson of each. */
export const STAGES: Readonly<Record<StageId, readonly [first: number, last: number]>> = {
  letters: [1, 15],
  signs: [16, 23],
  tashkeel: [24, 25],
  sentences: [26, 30],
  paragraphs: [31, 33],
  essays: [34, 35],
  path: [1, 35],
}
export const STAGE_IDS = Object.keys(STAGES) as StageId[]

export interface Certificate {
  stage: StageId
  /** When the stage was mastered. */
  at: string
  /** The mean of the practices that mastered it. */
  accuracy: number
  /** The best speed among them, in words a minute. */
  speed: number
}

/** The lessons of a stage; the tashkīl, which is optional, is no part of the whole path. */
export function lessonsOf(stage: StageId): number[] {
  const [first, last] = STAGES[stage]
  return Array.from({ length: last - first + 1 }, (_, index) => first + index).filter(
    (lesson) => stage === 'tashkeel' || !isOptional({ lesson, kind: 'keys' }),
  )
}

const EASIEST = marksFor('gentle')

/**
 * The practices that mastered a part, in their order; none if the learner's place was past it. By the
 * marks of now, or else by the easiest: a stage once mastered isn't lost by choosing stricter marks.
 */
function mastering(part: LessonPart, own: readonly Attempt[], { marks }: Terms): Attempt[] {
  const tries = own.filter((attempt) => attempt.part === partId(part))
  for (const some of [marks, EASIEST]) {
    const passes = tries.filter((attempt) => isPass(part.kind, attempt, some))
    if (passes.length >= PASSES_NEEDED) return passes.slice(0, PASSES_NEEDED)
  }
  return []
}

/**
 * Null until every part of the stage is mastered. A stage that the placement test passed over whole has
 * none either: nothing of it was practised, so there is nothing to certify.
 */
export function certificateOf(
  stage: StageId,
  attempts: readonly Attempt[],
  learnerId: string | null,
  terms: Terms,
): Certificate | null {
  const own = attempts.filter((attempt) => attempt.learnerId === learnerId)
  const byPart = attemptsOf(own, learnerId)
  const parts = lessonsOf(stage).flatMap(partsOf)
  if (!parts.every((part) => isMastered(part, byPart, terms))) return null
  const passes = parts.flatMap((part) => mastering(part, own, terms))
  if (!passes.length) return null
  // the keys alone are typed slowly, and no speed is asked there
  const withSpeed = passes.filter(({ part }) => !part.endsWith('-keys'))
  return {
    stage,
    at: passes.map(({ at }) => at).reduce((a, b) => (a > b ? a : b)),
    accuracy: passes.reduce((sum, { accuracy }) => sum + accuracy, 0) / passes.length,
    speed: Math.max(0, ...withSpeed.map(({ speed }) => speed)),
  }
}

/** How many lessons of a stage are mastered. */
export function lessonsMastered(
  stage: StageId,
  attempts: readonly Attempt[],
  learnerId: string | null,
  terms: Terms,
): number {
  const byPart = attemptsOf(attempts, learnerId)
  return lessonsOf(stage).filter((lesson) =>
    partsOf(lesson).every((part) => isMastered(part, byPart, terms)),
  ).length
}
