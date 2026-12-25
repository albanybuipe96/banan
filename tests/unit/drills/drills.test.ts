import { describe, expect, it } from 'vitest'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { buildDrill } from '@/domain/drills/build-drill'
import { keyDrill } from '@/domain/drills/key-drill'
import { seededRandom } from '@/domain/drills/random'
import { holdsUnwantedWord } from '@/domain/drills/unwanted-words'
import { wordDrill } from '@/domain/drills/word-drill'
import { reviewDrill } from '@/domain/drills/review-drill'
import { weakKeysOf } from '@/domain/drills/weak-keys'
import { keysLearnedBy, LESSON_PARTS, newKeysOf, TASHKEEL_PARTS } from '@/domain/path/lessons'

/** The lessons of letters and hamza. */
const lessons = Array.from({ length: 18 }, (_, index) => index + 1)

describe('a keys drill', () => {
  it('begins with the new keys alone', () => {
    expect(keyDrill(1, [], seededRandom(1))[0]).toBe('بببب تتتت ببتت تتبب بتبت تبتب')
  })

  it('uses only learned keys, leans on the new ones, and never spells an unwanted word', () => {
    for (const lesson of lessons) {
      const learned = keysLearnedBy(lesson)
      for (let seed = 0; seed < 60; seed++) {
        const lines = keyDrill(lesson, [], seededRandom(seed))
        const letters = [...lines.join('').replaceAll(' ', '')]
        expect(letters.every((letter) => learned.includes(letter))).toBe(true)
        const fresh = letters.filter((letter) => newKeysOf(lesson).includes(letter))
        expect(fresh.length / letters.length).toBeGreaterThan(0.4)
        expect(lines.join(' ').split(' ').filter(holdsUnwantedWord)).toEqual([])
      }
    }
  })

  it('keeps ة and ى for the end of a group, and still practises them', () => {
    expect(keyDrill(9, [], seededRandom(1))[0]).toBe('دددد دة ددة دددة ددة دة')
    for (const lesson of [9, 11, 15]) {
      for (let seed = 0; seed < 60; seed++) {
        const lines = keyDrill(lesson, ['ى'], seededRandom(seed))
        expect(lines.filter((line) => /[ةىء][^ ]/.test(line))).toEqual([])
        if (lesson < 15) expect(lines.slice(1).join('').match(/[ةى]/g)!.length).toBeGreaterThan(6)
      }
    }
  })

  it('begins groups with إ, and nowhere else', () => {
    for (let seed = 0; seed < 60; seed++) {
      const mixed = keyDrill(16, [], seededRandom(seed)).slice(1).join(' ')
      expect(mixed).not.toMatch(/[^ ]إ/)
      expect(mixed.match(/إ/g)!.length).toBeGreaterThan(5)
    }
  })

  it('is the same for the same seed, and different for another', () => {
    expect(keyDrill(4, [], seededRandom(7))).toEqual(keyDrill(4, [], seededRandom(7)))
    expect(keyDrill(4, [], seededRandom(7))).not.toEqual(keyDrill(4, [], seededRandom(8)))
  })
})

describe('weak keys', () => {
  const now = new Date(2026, 11, 24)
  const key = (character: string, slips: number, day = '2026-12-24', presses = 20) => ({
    learnerId: 'a',
    character,
    day,
    presses,
    slips,
    time: 0,
  })
  const weak = (keyDays: ReturnType<typeof key>[]) =>
    weakKeysOf(keyDays, 'a', keysLearnedBy(5), now)

  it('are those missed more than one time in twenty, worst first', () => {
    expect(weak([key('س', 4), key('م', 1), key('ك', 8), key(' ', 9)])).toEqual(['ك', 'س'])
  })

  it('are judged on enough presses, the last two weeks, and learned letters only', () => {
    expect(weak([key('س', 3, '2026-12-24', 9)])).toEqual([])
    expect(weak([key('س', 9, '2026-12-10')])).toEqual([])
    expect(weak([key('س', 9, '2026-12-11')])).toEqual(['س'])
    expect(weak([key('ظ', 9)])).toEqual([])
    expect(weak([{ ...key('س', 9), learnerId: 'b' }])).toEqual([])
  })

  it('are left behind once they go well', () => {
    expect(weak([key('س', 4), key('س', 0, '2026-12-23', 100)])).toEqual([])
  })

  it('come up more in the next lessons', () => {
    const count = (weakKeys: string[]) =>
      Array.from({ length: 40 }, (_, seed) => keyDrill(8, weakKeys, seededRandom(seed)).join(''))
        .join('')
        .split('ك').length
    expect(count(['ك'])).toBeGreaterThan(count([]) * 1.8)
  })

  it('have a practice of their own, with real words that hold them', () => {
    const lines = reviewDrill(5, ['ك'], WORDS_BY_LESSON, seededRandom(1))
    expect(lines).toHaveLength(4)
    const words = lines.slice(2).join(' ').split(' ')
    expect(words).toHaveLength(10)
    expect(words.every((word) => word.includes('ك'))).toBe(true)
    expect([...lines.join('').replaceAll(' ', '')].every((l) => keysLearnedBy(5).includes(l))).toBe(
      true,
    )
    // no words yet in the first lesson: letters only
    expect(reviewDrill(1, ['ب'], WORDS_BY_LESSON, seededRandom(1))).toHaveLength(4)
  })
})

describe('a words drill', () => {
  it('has four lines of five words, never the same word twice running', () => {
    for (let seed = 0; seed < 60; seed++) {
      const lines = wordDrill(['باب', 'بال', 'تل'], seededRandom(seed))
      expect(lines.map((line) => line.split(' ').length)).toEqual([5, 5, 5, 5])
      const words = lines.join(' ').split(' ')
      expect(words.filter((word, index) => word === words[index - 1])).toEqual([])
    }
  })

  it('is refused for a lesson without words', () => {
    expect(() =>
      buildDrill({ lesson: 1, kind: 'words' }, { words: {}, weakKeys: [] }, seededRandom(1)),
    ).toThrow()
  })
})

describe('the words', () => {
  it('are there for every part of the path that needs them', () => {
    const needed = [...LESSON_PARTS, ...TASHKEEL_PARTS]
      .filter(({ kind }) => kind === 'words')
      .map(({ lesson }) => lesson)
    expect(Object.keys(WORDS_BY_LESSON).map(Number)).toEqual(needed)
  })

  it.each(Object.entries(WORDS_BY_LESSON))(
    'of lesson %s use its keys and earlier ones',
    (n, words) => {
      const lesson = Number(n)
      for (const word of words) {
        const letters = [...word.replaceAll(' ', '')]
        expect(
          letters.filter((letter) => !keysLearnedBy(lesson).includes(letter)),
          word,
        ).toEqual([])
        expect(
          letters.some((letter) => newKeysOf(lesson).includes(letter)),
          word,
        ).toBe(true)
      }
      expect(new Set(words).size).toBe(words.length)
      expect(words.length).toBeGreaterThanOrEqual(12)
    },
  )
})
