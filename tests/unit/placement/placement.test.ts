import { describe, expect, it } from 'vitest'
import { TEXTS_BY_LESSON } from '@/content/texts/texts-by-lesson'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { seededRandom } from '@/domain/drills/random'
import { newKeysOf } from '@/domain/path/lessons'
import { placeFrom } from '@/domain/placement/placement'
import {
  HIGHEST_PLACE,
  lessonsOf,
  PLACEMENT_STEPS,
  placementLines,
} from '@/domain/placement/placement-lines'
import { typeOn } from '@/domain/typing/correcting'
import { startSession, typeCharacters, type TypingSession } from '@/domain/typing/session'

const linesFor = (seed: number) =>
  placementLines(WORDS_BY_LESSON, TEXTS_BY_LESSON, seededRandom(seed))
const SEEDS = Array.from({ length: 40 }, (_, index) => index * 977)

interface Typist {
  /** Milliseconds a key. */
  pace?: number
  /** Letters that are missed each time, or searched for. */
  misses?: string
  searches?: string
  /** Stops after this many characters. */
  until?: number
}

function type(line: string, index: number, typist: Typist): TypingSession {
  const { pace = 250, misses = '', searches = '', until = Infinity } = typist
  const isText = index >= 5
  const press = isText ? typeOn : typeCharacters
  let session = startSession(line, isText)
  let now = 0
  for (const character of [...line].slice(0, until)) {
    now += searches.includes(character) ? 3000 : pace
    if (misses.includes(character) && !isText) session = press(session, '#', now)
    session = press(session, character, now)
  }
  return session
}

describe("the test's lines", () => {
  it('have every key of their lessons, and are short', () => {
    for (const seed of SEEDS) {
      const lines = linesFor(seed)
      expect(lines).toHaveLength(PLACEMENT_STEPS.length)
      PLACEMENT_STEPS.slice(0, 5).forEach((step, index) => {
        for (const key of lessonsOf(step).flatMap(newKeysOf)) {
          expect(lines[index], `${key} in ${index}`).toContain(key)
        }
      })
      expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(230)
    }
  })

  it('differ from one test to the next', () => {
    expect(linesFor(1)[0]).not.toBe(linesFor(500)[0])
  })
})

describe('the place on the path', () => {
  const lines = linesFor(7)
  const place = (count: number, last: Typist = {}) =>
    placeFrom(
      lines
        .slice(0, count)
        .map((line, index) => type(line, index, index === count - 1 ? last : {})),
    )

  it('is the first lesson with a key that is missed or searched for', () => {
    expect(place(1, { misses: 'ب' })).toBe(1)
    expect(place(1, { misses: 'س' })).toBe(4)
    expect(place(2, { searches: 'هق' })).toBe(7)
    expect(place(3, { misses: 'ظط' })).toBe(15)
    expect(place(4, { misses: 'ـ' })).toBe(19)
    expect(place(5, { misses: '١٢٣٤٥' })).toBe(22)
  })

  it('forgives one slip', () => {
    const line = lines[0]!
    const once = typeCharacters(startSession(line), '#', 0)
    const session = [...line].reduce((s, one, i) => typeCharacters(s, one, (i + 1) * 250), once)
    expect(placeFrom([session])).toBe(6)
  })

  it('is the start of a step typed right but slowly', () => {
    expect(place(2, { pace: 1300 })).toBe(6)
    expect(place(6, { pace: 800 })).toBe(26)
    expect(place(7, { pace: 600 })).toBe(31)
  })

  it('is after every step passed, up to the essays', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((count) => place(count))).toEqual([
      ...[6, 11, 16, 20, 26, 31],
      HIGHEST_PLACE,
    ])
  })

  it('is judged by what was typed when the test is ended early', () => {
    expect(place(1, { until: 1 })).toBeLessThanOrEqual(5)
    expect(place(6, { until: 20 })).toBe(26)
    // a beginning is not a line passed
    expect(place(2, { until: lines[1]!.length - 1 })).toBeLessThanOrEqual(10)
  })
})
