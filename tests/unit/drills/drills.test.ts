import { describe, expect, it } from 'vitest'
import { HOME_ROW_WORDS } from '@/content/words/home-row'
import { buildDrill } from '@/domain/drills/build-drill'
import { keyDrill } from '@/domain/drills/key-drill'
import { seededRandom } from '@/domain/drills/random'
import { holdsUnwantedWord } from '@/domain/drills/unwanted-words'
import { wordDrill } from '@/domain/drills/word-drill'
import { keysLearnedBy, LESSON_KEYS, newKeysOf } from '@/domain/path/lessons'

const lessons = LESSON_KEYS.map((_, index) => index + 1)

describe('a keys drill', () => {
  it('begins with the new keys alone', () => {
    expect(keyDrill(1, seededRandom(1))[0]).toBe('بببب تتتت ببتت تتبب بتبت تبتب')
  })

  it('uses only learned keys, leans on the new ones, and never spells an unwanted word', () => {
    for (const lesson of lessons) {
      const learned = keysLearnedBy(lesson)
      for (let seed = 0; seed < 60; seed++) {
        const lines = keyDrill(lesson, seededRandom(seed))
        const letters = [...lines.join('').replaceAll(' ', '')]
        expect(letters.every((letter) => learned.includes(letter))).toBe(true)
        const fresh = letters.filter((letter) => newKeysOf(lesson).includes(letter))
        expect(fresh.length / letters.length).toBeGreaterThan(0.4)
        expect(lines.join(' ').split(' ').filter(holdsUnwantedWord)).toEqual([])
      }
    }
  })

  it('is the same for the same seed, and different for another', () => {
    expect(keyDrill(4, seededRandom(7))).toEqual(keyDrill(4, seededRandom(7)))
    expect(keyDrill(4, seededRandom(7))).not.toEqual(keyDrill(4, seededRandom(8)))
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
    expect(() => buildDrill({ lesson: 9, kind: 'words' }, {}, seededRandom(1))).toThrow()
  })
})

describe('the home row words', () => {
  it.each(Object.entries(HOME_ROW_WORDS))(
    'of lesson %s use its keys and earlier ones',
    (n, words) => {
      const lesson = Number(n)
      for (const word of words) {
        const letters = [...word]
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
