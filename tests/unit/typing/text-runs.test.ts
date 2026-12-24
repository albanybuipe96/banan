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

  it('keep a mark with its letter, which stays the next one until its marks are typed', () => {
    const text = 'بَتَ'
    const typedSoFar = (keys: string) => textRuns(typed(text, keys)).map((run) => run.state)
    expect(textRuns(startSession(text))).toEqual([
      { state: 'next', text: 'بَ' },
      { state: 'waiting', text: 'تَ' },
    ])
    expect(typedSoFar('ب')).toEqual(['next', 'waiting'])
    expect(typedSoFar('بَ')).toEqual(['typed', 'next'])
    // a slip on the mark colours the letter with it
    expect(typedSoFar('بتَ')).toEqual(['slip', 'next'])
  })
})
