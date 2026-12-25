import { describe, expect, it } from 'vitest'
import {
  CHAPTERS,
  keysLearnedBy,
  PATH_PAGES,
  LESSON_PARTS,
  LESSONS,
  lettersLearnedBy,
  newKeysOf,
  partId,
  TASHKEEL_PARTS,
  textKind,
  type LessonPart,
} from '@/domain/path/lessons'
import {
  currentPart,
  isMastered,
  isOpen,
  isPass,
  marksFor,
  USUAL_TERMS,
  type Attempts,
} from '@/domain/path/mastery'

const parts = LESSON_PARTS.slice(0, 5)
const [keys1, keys2, words2] = parts as [LessonPart, LessonPart, LessonPart]
const good = { accuracy: 0.97, speed: 20 }
const slow = { accuracy: 0.97, speed: 5 }
const careless = { accuracy: 0.94, speed: 40 }

describe('the lessons', () => {
  it('teach every letter once, two at a time, and then every form of hamza', () => {
    const letters = lettersLearnedBy(15).join('')
    expect(new Set(letters).size).toBe(letters.length)
    expect(new Set(letters)).toEqual(new Set('ابتثجحخدذرزسشصضطظعغفقكلمنهويةى'))
    expect(LESSONS.slice(0, 15).every(({ keys }) => keys.length === 2)).toBe(true)
    expect(lettersLearnedBy(LESSONS.length).slice(letters.length).join('')).toBe('أإآءئؤ')
  })

  it('keep their numbers, which the saved attempts use', () => {
    expect([1, 15, 16, 19, 20, 22, 24].map((lesson) => newKeysOf(lesson).join(''))).toEqual([
      'بت',
      'طظ',
      'أإ',
      'ـ',
      '،.',
      '١٢٣٤٥',
      '\u064e\u064f\u0650\u0652',
    ])
  })

  it('leave the tashkīl out of the path, as a branch', () => {
    expect(TASHKEEL_PARTS.map(partId)).toEqual(['24-keys', '24-words', '25-keys', '25-words'])
    expect(LESSON_PARTS.some(({ lesson }) => lesson === 24 || lesson === 25)).toBe(false)
    expect(keysLearnedBy(30)).toEqual(keysLearnedBy(23))
  })

  it('call the texts of punctuation and digits phrases', () => {
    expect(textKind({ lesson: 19, kind: 'words' })).toBe('words')
    expect(textKind({ lesson: 20, kind: 'words' })).toBe('phrases')
    expect(textKind({ lesson: 20, kind: 'keys' })).toBe('keys')
  })

  it('end with whole texts, one part each', () => {
    expect(LESSON_PARTS.slice(-10).map(partId)).toEqual([
      ...[26, 27, 28, 29, 30].map((lesson) => `${lesson}-sentences`),
      ...[31, 32, 33].map((lesson) => `${lesson}-paragraphs`),
      ...[34, 35].map((lesson) => `${lesson}-essays`),
    ])
  })

  it('are all in the chapters, and the chapters on the pages', () => {
    expect(Object.values(CHAPTERS).flat()).toEqual(LESSONS.map((_, index) => index + 1))
    expect(Object.values(PATH_PAGES).flat()).toEqual(Object.keys(CHAPTERS))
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

describe('the marks', () => {
  const words = { lesson: 2, kind: 'words' } as const

  it('ask for less or more, and for no speed where the usual ask for none', () => {
    const [gentle, usual, strict] = (['gentle', 'usual', 'strict'] as const).map(marksFor)
    expect([gentle, usual, strict].map((marks) => marks!.words)).toEqual([
      { accuracy: 0.9, speed: 7 },
      { accuracy: 0.95, speed: 12 },
      { accuracy: 0.97, speed: 18 },
    ])
    expect(strict!.essays.accuracy).toBe(0.99)
    expect([gentle!.keys.speed, strict!.keys.speed, strict!.own.accuracy]).toEqual([0, 0, 0])
  })

  it('judge the same attempts differently', () => {
    const attempts = { '2-words': [1, 2].map(() => ({ accuracy: 0.92, speed: 10 })) }
    const by = (level: 'gentle' | 'usual') => ({ ...USUAL_TERMS, marks: marksFor(level) })
    expect(isMastered(words, attempts, by('gentle'))).toBe(true)
    expect(isMastered(words, attempts, by('usual'))).toBe(false)
  })
})
