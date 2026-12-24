import { describe, expect, it } from 'vitest'
import { CHAPTERS, LESSON_KEYS, LESSON_PARTS, partId, type LessonPart } from '@/domain/path/lessons'
import { currentPart, isMastered, isOpen, isPass, type Attempts } from '@/domain/path/mastery'

const parts = LESSON_PARTS.slice(0, 5)
const [keys1, keys2, words2] = parts as [LessonPart, LessonPart, LessonPart]
const good = { accuracy: 0.97, speed: 20 }
const slow = { accuracy: 0.97, speed: 5 }
const careless = { accuracy: 0.94, speed: 40 }

describe('the lessons', () => {
  it('teach every letter once, two at a time', () => {
    const letters = LESSON_KEYS.join('')
    expect(new Set(letters).size).toBe(letters.length)
    expect(new Set(letters)).toEqual(new Set('ابتثجحخدذرزسشصضطظعغفقكلمنهويةى'))
    expect(LESSON_KEYS.every((keys) => [...keys].length === 2)).toBe(true)
  })

  it('are all in the chapters', () => {
    expect(Object.values(CHAPTERS).flat()).toEqual(LESSON_KEYS.map((_, index) => index + 1))
  })

  it('add words from the second lesson', () => {
    expect(parts.map(partId)).toEqual(['1-keys', '2-keys', '2-words', '3-keys', '3-words'])
  })
})

describe('mastery', () => {
  it('asks for accuracy in keys, and for speed too in words', () => {
    expect(isPass('keys', slow)).toBe(true)
    expect(isPass('words', slow)).toBe(false)
    expect(isPass('words', good)).toBe(true)
    expect(isPass('keys', careless)).toBe(false)
  })

  it('takes two passes', () => {
    expect(isMastered(keys1, { '1-keys': [good] })).toBe(false)
    expect(isMastered(keys1, { '1-keys': [good, careless] })).toBe(false)
    expect(isMastered(keys1, { '1-keys': [good, careless, good] })).toBe(true)
  })

  it('opens one part at a time, and keeps what is mastered open', () => {
    expect(currentPart(parts, {})).toEqual(keys1)
    expect(isOpen(keys2, parts, {})).toBe(false)
    const attempts: Attempts = { '1-keys': [good, good] }
    expect(currentPart(parts, attempts)).toEqual(keys2)
    expect([keys1, keys2, words2].map((part) => isOpen(part, parts, attempts))).toEqual([
      true,
      true,
      false,
    ])
  })

  it('has nothing left when all is mastered', () => {
    const all = Object.fromEntries(parts.map((part) => [partId(part), [good, good]]))
    expect(currentPart(parts, all)).toBeNull()
  })
})
