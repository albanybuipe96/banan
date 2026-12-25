/**
 * Typing as in real life, for whole texts: a mistake stays, the text goes on, and the learner has to
 * notice it and go back with Backspace. A text ends only when nothing in it is wrong.
 *
 * A corrected mistake still counts as a wrong press. A right letter erased on the way back to it is
 * taken off the count and counted when it is typed again, so correcting costs time, not accuracy.
 */
import { sameCharacter } from './same-character'
import { waitUntil, withPress, type TypingSession } from './session'

/**
 * This many characters may be typed after a mistake before the keys stop answering. Enough to
 * notice it in one's own time; few enough that going back isn't a punishment.
 */
export const LONGEST_RUN_ON = 10

const firstMistake = ({ mistakes }: TypingSession): number | null =>
  mistakes?.size ? Math.min(...mistakes) : null

export const hasMistakes = (session: TypingSession): boolean => firstMistake(session) !== null

/** Whether nothing but Backspace answers now. */
export function mustCorrect(session: TypingSession): boolean {
  const first = firstMistake(session)
  if (first === null) return false
  const isAtEnd = session.position >= session.characters.length
  return isAtEnd || session.position - first > LONGEST_RUN_ON
}

function typeOne(session: TypingSession, typed: string, now: number): TypingSession {
  const wanted = session.characters[session.position]
  if (wanted === undefined || mustCorrect(session)) return session
  const wait = waitUntil(now, session)
  const right = sameCharacter(typed, wanted)
  return {
    ...session,
    position: session.position + 1,
    rightPresses: session.rightPresses + (right ? 1 : 0),
    wrongPresses: session.wrongPresses + (right ? 0 : 1),
    mistakes: right ? session.mistakes : new Set([...session.mistakes!, session.position]),
    time: session.time + wait,
    lastPressAt: now,
    keys: withPress(session.keys, wanted, wait, right),
  }
}

/** @param typed one character, or the two of Windows' لا key: each counts by itself. */
export const typeOn = (session: TypingSession, typed: string, now: number): TypingSession =>
  [...typed].reduce((after, character) => typeOne(after, character, now), session)

/** Backspace: the last character typed is taken away, right or wrong. */
export function eraseLast(session: TypingSession, now: number): TypingSession {
  if (!session.mistakes || session.position === 0) return session
  const position = session.position - 1
  const wasWrong = session.mistakes.has(position)
  const mistakes = new Set(session.mistakes)
  mistakes.delete(position)
  return {
    ...session,
    position,
    mistakes,
    rightPresses: session.rightPresses - (wasWrong ? 0 : 1),
    time: session.time + waitUntil(now, session),
    lastPressAt: now,
  }
}
