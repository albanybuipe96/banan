/**
 * Typing one text, from its first key to its last. Here the text waits: a wrong key is counted and
 * the same letter is asked for again. In whole texts mistakes stay instead: see `correcting.ts`.
 *
 * A session is plain data; every press returns a new one.
 */
import type { KeyTotals } from '../../../shared/learning'
import { isMark, shaddaFirst } from '../arabic-marks'
import { sameCharacter } from './same-character'

export interface TypingSession {
  characters: readonly string[]
  /** How many characters are typed; the next one expected is `characters[position]`. */
  position: number
  /** The places where a wrong key was pressed at least once. */
  slips: ReadonlySet<number>
  /** Set for whole texts: the places typed wrong and not corrected yet. */
  mistakes: ReadonlySet<number> | null
  rightPresses: number
  wrongPresses: number
  /** Time spent typing, in milliseconds, from the first press. */
  time: number
  lastPressAt: number | null
  keys: Readonly<Record<string, KeyTotals>>
}

/** A longer wait than this is a rest, not typing: only this much of it is counted. */
export const LONGEST_COUNTED_WAIT = 5000

/** @param keepsMistakes whether a mistake stays until it is corrected (whole texts). */
export function startSession(text: string, keepsMistakes = false): TypingSession {
  return {
    characters: [...shaddaFirst(text)],
    position: 0,
    slips: new Set(),
    mistakes: keepsMistakes ? new Set() : null,
    rightPresses: 0,
    wrongPresses: 0,
    time: 0,
    lastPressAt: null,
    keys: {},
  }
}

export const isFinished = (session: TypingSession): boolean =>
  session.position >= session.characters.length && !session.mistakes?.size

/** Whether `typed` (two letters, for the لا key) is what the text asks for next. */
function isExpected(session: TypingSession, typed: string): boolean {
  return [...typed].every((character, index) => {
    const expected = session.characters[session.position + index]
    return expected !== undefined && sameCharacter(character, expected)
  })
}

/**
 * Two marks on one letter (a shadda and its vowel) may be typed in either order: the one typed is
 * brought forward, and the other waits.
 */
function withMarkFirst(session: TypingSession, typed: string): TypingSession {
  const { characters, position } = session
  if (!isMark(typed)) return session
  let index = position
  while (isMark(characters[index] ?? '') && characters[index] !== typed) index++
  if (index === position || characters[index] !== typed) return session
  const reordered = [...characters]
  reordered.splice(index, 1)
  reordered.splice(position, 0, typed)
  return { ...session, characters: reordered }
}

export function withPress(
  keys: TypingSession['keys'],
  character: string,
  wait: number,
  right: boolean,
): TypingSession['keys'] {
  const before = keys[character] ?? { presses: 0, slips: 0, time: 0 }
  const after = {
    presses: before.presses + 1,
    slips: before.slips + (right ? 0 : 1),
    time: before.time + wait,
  }
  return { ...keys, [character]: after }
}

/** The time a press took, as far as it counts. */
export const waitUntil = (now: number, { lastPressAt }: TypingSession): number =>
  lastPressAt === null ? 0 : Math.min(Math.max(now - lastPressAt, 0), LONGEST_COUNTED_WAIT)

/** @param now the time of the press, in milliseconds. */
export function typeCharacters(before: TypingSession, typed: string, now: number): TypingSession {
  if (isFinished(before) || !typed) return before
  const session = withMarkFirst(before, typed)
  const wait = waitUntil(now, session)
  const right = isExpected(session, typed)
  const pressed = {
    ...session,
    time: session.time + wait,
    lastPressAt: now,
    // a slip belongs to the letter that was wanted, not the one that was hit
    keys: withPress(session.keys, session.characters[session.position]!, wait, right),
  }
  if (right) {
    return {
      ...pressed,
      position: session.position + [...typed].length,
      rightPresses: session.rightPresses + 1,
    }
  }
  return {
    ...pressed,
    wrongPresses: session.wrongPresses + 1,
    slips: new Set([...session.slips, session.position]),
  }
}
