/**
 * A line cut into runs to colour. Neighbours that look the same share a run, and a mark (tashkīl)
 * stays with its letter, so the letters keep their joins.
 */
import type { TypingSession } from './session'

export type RunState = 'typed' | 'slip' | 'next' | 'waiting'

export interface TextRun {
  state: RunState
  text: string
}

const IS_MARK = /^\p{Mn}$/u

function stateAt(session: TypingSession, index: number): RunState {
  if (index === session.position) return 'next'
  if (index > session.position) return 'waiting'
  return session.slips.has(index) ? 'slip' : 'typed'
}

export function textRuns(session: TypingSession): TextRun[] {
  const runs: TextRun[] = []
  session.characters.forEach((character, index) => {
    const state = stateAt(session, index)
    const last = runs.at(-1)
    if (last && (last.state === state || IS_MARK.test(character))) last.text += character
    else runs.push({ state, text: character })
  })
  return runs
}
