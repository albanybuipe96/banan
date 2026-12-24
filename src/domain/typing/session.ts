/**
 * Typing one text, from its first key to its last. The text waits: a wrong key is counted and
 * the same letter is asked for again (stages 1 to 3; from sentences on, mistakes will stay and be
 * corrected with Backspace).
 *
 * A session is plain data; every press returns a new one.
 */
import { sameCharacter } from './same-character'

/** How one character of the keyboard is going: the basis for finding weak keys. */
export interface KeyRecord {
  presses: number
  slips: number
  /** Time spent finding the key, in milliseconds. */
  time: number
}

export interface TypingSession {
  characters: readonly string[]
  /** How many characters are typed; the next one expected is `characters[position]`. */
  position: number
  /** The places where a wrong key was pressed at least once. */
  slips: ReadonlySet<number>
  rightPresses: number
  wrongPresses: number
  /** Time spent typing, in milliseconds, from the first press. */
  time: number
  lastPressAt: number | null
  keys: Readonly<Record<string, KeyRecord>>
}

/** A longer wait than this is a rest, not typing: only this much of it is counted. */
export const LONGEST_COUNTED_WAIT = 5000

export function startSession(text: string): TypingSession {
  return {
    characters: [...text],
    position: 0,
    slips: new Set(),
    rightPresses: 0,
    wrongPresses: 0,
    time: 0,
    lastPressAt: null,
    keys: {},
  }
}

export const isFinished = (session: TypingSession): boolean =>
  session.position >= session.characters.length

/** Whether `typed` (two letters, for the لا key) is what the text asks for next. */
function isExpected(session: TypingSession, typed: string): boolean {
  return [...typed].every((character, index) => {
    const expected = session.characters[session.position + index]
    return expected !== undefined && sameCharacter(character, expected)
  })
}

function withPress(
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

/** @param now the time of the press, in milliseconds. */
export function typeCharacters(session: TypingSession, typed: string, now: number): TypingSession {
  if (isFinished(session) || !typed) return session
  const wait =
    session.lastPressAt === null
      ? 0
      : Math.min(Math.max(now - session.lastPressAt, 0), LONGEST_COUNTED_WAIT)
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
