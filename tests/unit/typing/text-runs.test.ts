import { describe, expect, it } from 'vitest'
import { startSession, typeCharacters } from '@/domain/typing/session'
import { textRuns } from '@/domain/typing/text-runs'

const typed = (text: string, keys: string) =>
  [...keys].reduce((session, key, i) => typeCharacters(session, key, i), startSession(text))

describe('the coloured runs of a line', () => {
  it('show what is typed, slipped, next and waiting, and lose nothing', () => {
    const runs = textRuns(typed('باب بلا', 'بتاب '))
    expect(runs).toEqual([
      { state: 'typed', text: 'ب' },
      { state: 'slip', text: 'ا' },
      { state: 'typed', text: 'ب ' },
      { state: 'next', text: 'ب' },
      { state: 'waiting', text: 'لا' },
    ])
  })

  it('keep a mark with its letter', () => {
    const runs = textRuns(startSession('بَتَ'))
    expect(runs).toEqual([
      { state: 'next', text: 'بَ' },
      { state: 'waiting', text: 'تَ' },
    ])
  })
})
