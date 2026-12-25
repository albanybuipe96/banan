/** Where a learner starts on the path, from the sessions of the placement test (one a step). */
import type { KeyTotals } from '../../../shared/learning'
import { isText, newKeysOf, topicOf, type PartKind } from '../path/lessons'
import { MASTERY_MARKS } from '../path/mastery'
import { addTotals, resultOf } from '../typing/results'
import { isFinished, type TypingSession } from '../typing/session'
import { HIGHEST_PLACE, lessonsOf, PLACEMENT_STEPS } from './placement-lines'

/** A lesson's keys come only a few times here, so one slip is forgiven. */
const FORGIVEN_SLIPS = 1
const LEAST_ACCURACY = 0.9
/** Milliseconds for a key: longer than this it is being looked for. */
const LONGEST_SEARCH = 1500

function knowsKeys(lesson: number, session: TypingSession): boolean {
  const { presses, slips, time } = newKeysOf(lesson)
    .flatMap((key) => session.keys[key] ?? [])
    .reduce<KeyTotals>(addTotals, { presses: 0, slips: 0, time: 0 })
  // not reached; in a finished line only ا may be missing, typed with ل on the key of لا
  if (!presses) return isFinished(session)
  const isAccurate = slips <= FORGIVEN_SLIPS || 1 - slips / presses >= LEAST_ACCURACY
  return isAccurate && time / presses <= LONGEST_SEARCH
}

/** The lesson of this step to start from, or null when the step is passed. */
export function stoppedAt(index: number, session: TypingSession): number | null {
  const step = PLACEMENT_STEPS[index]!
  const topic = topicOf(step.from) as PartKind
  const { accuracy, speed } = resultOf([session])
  if (isText(topic)) {
    const marks = MASTERY_MARKS[topic]
    const isPassed = isFinished(session) && accuracy >= marks.accuracy && speed >= marks.speed
    return isPassed ? null : step.from
  }
  const unknown = lessonsOf(step).find((lesson) => !knowsKeys(lesson, session))
  if (unknown !== undefined) return unknown
  if (!isFinished(session)) return step.to
  // every key is known, but slowly: the path asks for this much of words
  return speed >= MASTERY_MARKS.words.speed ? null : step.from
}

export function placeFrom(sessions: readonly TypingSession[]): number {
  for (const [index, session] of sessions.entries()) {
    const lesson = stoppedAt(index, session)
    if (lesson !== null) return lesson
  }
  return PLACEMENT_STEPS[sessions.length]?.from ?? HIGHEST_PLACE
}
