import { describe, expect, it } from 'vitest'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { buildDrill } from '@/domain/drills/build-drill'
import { seededRandom } from '@/domain/drills/random'
import { reviewDrill } from '@/domain/drills/review-drill'
import { keysLearnedBy, LESSONS, newKeysOf } from '@/domain/path/lessons'

const drill = (lesson: number, seed = 1) =>
  buildDrill({ lesson, kind: 'keys' }, { words: WORDS_BY_LESSON, weakKeys: [] }, seededRandom(seed))
const signLessons = [19, 20, 21, 22, 23, 24, 25]

describe("the signs' drills", () => {
  it.each(signLessons)('of lesson %i use learned keys only, and every new one', (lesson) => {
    const learned = [...keysLearnedBy(lesson), ' ']
    for (let seed = 0; seed < 40; seed++) {
      const lines = drill(lesson, seed)
      expect(lines).toHaveLength(4)
      const text = lines.join('')
      expect([...text].filter((character) => !learned.includes(character))).toEqual([])
      for (const key of newKeysOf(lesson)) {
        expect(text.split(key).length - 1, key).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('put punctuation after a word', () => {
    expect(drill(20)[0]).toBe('بت، تب. بت، تب. بت، تب.')
    expect(drill(21, 3).join(' ')).not.toMatch(/(^| )[؟؛:]/)
  })

  it('put the taṭwīl after the article, before م ج ح خ', () => {
    expect(drill(19)[0]).toBe('الـم الـج الـح الـخ الـم الـج')
    for (const word of drill(19, 5).join(' ').split(' ')) expect(word).toMatch(/^الـ[مجحخ]/)
  })

  it('begin no long number with a zero', () => {
    for (let seed = 0; seed < 60; seed++) {
      expect(drill(23, seed).slice(1).join(' ')).not.toMatch(/(^| )٠[٠-٩]/)
    }
  })

  it('give every mark a letter to sit on', () => {
    for (const lesson of [24, 25]) {
      for (let seed = 0; seed < 40; seed++) {
        const text = drill(lesson, seed).join(' ')
        expect(text).not.toMatch(/(^| )\p{Mn}/u)
        expect(text).not.toMatch(/[اوىةء]\p{Mn}/u)
      }
    }
  })
})

describe('a weak sign', () => {
  const signs = LESSONS.slice(18, 23).flatMap(({ keys }) => keys)
  it.each(signs)('%s is practised in words or phrases that use it', (sign) => {
    const lines = reviewDrill(23, [sign], WORDS_BY_LESSON, seededRandom(1))
    expect(lines).toHaveLength(4)
    expect(lines.every((line) => line.includes(sign))).toBe(true)
  })

  it('and a weak letter share the practice', () => {
    const lines = reviewDrill(23, ['،', 'ك'], WORDS_BY_LESSON, seededRandom(1))
    expect(lines).toHaveLength(4)
    expect(lines.slice(0, 2).join('')).not.toContain('،')
  })
})
