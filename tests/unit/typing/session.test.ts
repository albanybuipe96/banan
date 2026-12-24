import { describe, expect, it } from 'vitest'
import { keyTotalsOf, resultOf, weakestKeys } from '@/domain/typing/results'
import {
  isFinished,
  LONGEST_COUNTED_WAIT,
  startSession,
  typeCharacters,
  type TypingSession,
} from '@/domain/typing/session'

/** Types each item as one press, `gap` milliseconds apart. */
const typeAll = (text: string, presses: string[], gap = 200): TypingSession =>
  presses.reduce(
    (session, typed, index) => typeCharacters(session, typed, 1000 + index * gap),
    startSession(text),
  )

describe('typing a text', () => {
  it('moves on with each right key, spaces too', () => {
    const session = typeAll('بت ب', ['ب', 'ت', ' ', 'ب'])
    expect(isFinished(session)).toBe(true)
    expect(session).toMatchObject({ rightPresses: 4, wrongPresses: 0 })
  })

  it('waits at a wrong key, and remembers the place and the letter that was wanted', () => {
    const session = typeAll('بت', ['ب', 'ن', 'ن'])
    expect(session.position).toBe(1)
    expect([...session.slips]).toEqual([1])
    expect(session.keys['ت']).toMatchObject({ presses: 2, slips: 2 })
    expect(session.keys['ن']).toBeUndefined()
    expect(isFinished(typeCharacters(session, 'ت', 2000))).toBe(true)
  })

  it('takes لا from one key or two, but not from the one key where only ل is wanted', () => {
    expect(isFinished(typeAll('بلا', ['ب', 'لا']))).toBe(true)
    expect(isFinished(typeAll('بلا', ['ب', 'ل', 'ا']))).toBe(true)
    expect(typeAll('بل', ['ب', 'لا'])).toMatchObject({ position: 1, wrongPresses: 1 })
  })

  it('takes digits in either form, and nothing else loosely', () => {
    expect(isFinished(typeAll('٤٢', ['4', '٢']))).toBe(true)
    expect(typeAll('أ', ['ا'])).toMatchObject({ position: 0, wrongPresses: 1 })
    expect(typeAll('ى', ['ي'])).toMatchObject({ position: 0, wrongPresses: 1 })
  })

  it('takes the marks of a letter in either order, and counts the right ones', () => {
    const [fatha, shadda] = ['\u064e', '\u0651']
    const text = `ب${fatha}${shadda}ت`
    for (const marks of [
      [shadda, fatha],
      [fatha, shadda],
    ]) {
      const session = typeAll(text, ['ب', ...marks, 'ت'])
      expect(session).toMatchObject({ rightPresses: 4, wrongPresses: 0 })
      expect(isFinished(session)).toBe(true)
      expect(session.keys[fatha]).toMatchObject({ presses: 1, slips: 0 })
    }
    // shadda is asked for first, however the text was written
    expect(startSession(text).characters[1]).toBe(shadda)
    // a mark of the next letter is not this letter's
    expect(typeAll(`ب${shadda}ت${fatha}`, ['ب', fatha])).toMatchObject({ wrongPresses: 1 })
  })

  it('ignores presses after the end', () => {
    const done = typeAll('ب', ['ب'])
    expect(typeCharacters(done, 'ت', 9999)).toBe(done)
  })
})

describe('the result', () => {
  it('measures speed in words of five characters, from the first press', () => {
    // 11 characters, 10 of them timed at 200 ms: 2 words in 2 seconds
    const result = resultOf([typeAll('ببببببببببب', [...'ببببببببببب'])])
    expect(result.speed).toBeCloseTo(60)
    expect(result.accuracy).toBe(1)
  })

  it('counts every wrong press against accuracy', () => {
    expect(resultOf([typeAll('بت', ['ب', 'ن', 'ن', 'ت'])]).accuracy).toBe(0.5)
  })

  it('does not count a rest as typing', () => {
    expect(typeAll('ببب', ['ب', 'ب', 'ب'], 60_000).time).toBe(2 * LONGEST_COUNTED_WAIT)
  })

  it('joins several lines, and finds the weakest keys in all of them', () => {
    const lines = [typeAll('بت', ['ب', 'ن', 'ت']), typeAll('تب', ['ت', 'ن', 'ن', 'ب'])]
    expect(resultOf(lines).accuracy).toBeCloseTo(4 / 7)
    expect(weakestKeys(keyTotalsOf(lines), 5)).toEqual(['ب', 'ت'])
    expect(weakestKeys(keyTotalsOf(lines), 1)).toEqual(['ب'])
    expect(weakestKeys(keyTotalsOf([typeAll('ب', ['ب'])]), 5)).toEqual([])
  })
})
