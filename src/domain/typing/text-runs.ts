/**
 * A line cut into runs to colour. Neighbours that look the same share a run, and the marks
 * (tashkīl) go with their letter, so the letters keep their joins. While a mark is awaited, its
 * whole letter is the next one.
 */
import { isMark } from '../arabic-marks'
import type { TypingSession } from './session'

export type RunState = 'typed' | 'slip' | 'mistake' | 'next' | 'waiting'

export interface TextRun {
  state: RunState
  text: string
}

/** The state of a letter and its marks, from `start` up to `end`. */
function stateOf(session: TypingSession, start: number, end: number): RunState {
  const { position, slips, mistakes } = session
  if (mistakes?.has(start)) return 'mistake'
  if (position < start) return 'waiting'
  if (position < end) return 'next'
  for (let index = start; index < end; index++) if (slips.has(index)) return 'slip'
  return 'typed'
}

export function textRuns(session: TypingSession): TextRun[] {
  const { characters } = session
  const runs: TextRun[] = []
  for (let start = 0, end = 1; start < characters.length; start = end, end = start + 1) {
    while (isMark(characters[end] ?? '')) end++
    const state = stateOf(session, start, end)
    const text = characters.slice(start, end).join('')
    const last = runs.at(-1)
    if (last?.state === state) last.text += text
    else runs.push({ state, text })
  }
  return runs
}
