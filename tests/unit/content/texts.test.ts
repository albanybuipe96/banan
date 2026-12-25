import { describe, expect, it } from 'vitest'
import { TEXTS_BY_LESSON } from '@/content/texts/texts-by-lesson'
import { intoPages, LONGEST_PAGE, textPractice } from '@/domain/drills/text-practice'
import { keysLearnedBy, LESSON_PARTS, isText, topicOf } from '@/domain/path/lessons'

const lessons = LESSON_PARTS.filter(({ kind }) => isText(kind)).map(({ lesson }) => lesson)
const all = lessons.flatMap((lesson) => TEXTS_BY_LESSON[lesson]!)
const wordsIn = (text: string) => text.split(' ').length

describe('the texts', () => {
  it('are there for every lesson that needs them, and none comes twice', () => {
    expect(Object.keys(TEXTS_BY_LESSON).map(Number)).toEqual(lessons)
    expect(new Set(all.map(({ text }) => text)).size).toBe(all.length)
  })

  it('ask only for keys that have been taught, and are spaced as they should be', () => {
    const known = new Set([...keysLearnedBy(30), ' '])
    for (const { text } of all) {
      expect(
        [...text].filter((character) => !known.has(character)),
        text,
      ).toEqual([])
      expect(text, text).not.toMatch(/ {2}|^ | $| [،؛:.؟]|[،؛:.؟](?=[^ ])/)
      expect(text, text).toMatch(/[.؟]$/)
    }
  })

  it('name their sources, but for the everyday sentences', () => {
    for (const lesson of lessons) {
      const named = TEXTS_BY_LESSON[lesson]!.filter(({ source }) => /[٠-٩]/.test(source))
      expect(named.length, `${lesson}`).toBe(lesson === 26 ? 0 : TEXTS_BY_LESSON[lesson]!.length)
    }
  })

  it('are as long as their stage asks', () => {
    const lengths = { sentences: [3, 25], paragraphs: [40, 80], essays: [250, 400] }
    for (const lesson of lessons) {
      const [least, most] = lengths[topicOf(lesson) as keyof typeof lengths]
      for (const { text } of TEXTS_BY_LESSON[lesson]!) {
        expect(wordsIn(text), text).toBeGreaterThanOrEqual(least!)
        expect(wordsIn(text), text).toBeLessThanOrEqual(most!)
      }
    }
  })

  it('are cut into pages without losing a word', () => {
    for (const { text } of all) {
      const pages = intoPages(text)
      expect(pages.join(' ')).toBe(text)
      expect(Math.max(...pages.map((page) => page.length))).toBeLessThanOrEqual(LONGEST_PAGE)
    }
    // at a pause where there is one
    expect(intoPages('كتب الدرس، ثم قرأ الكتاب', 14)).toEqual(['كتب الدرس،', 'ثم قرأ الكتاب'])
  })

  it('come in turn: five sentences, or one passage', () => {
    const sentences = TEXTS_BY_LESSON[27]!
    const three = [0, 1, 2].flatMap((done) => textPractice('sentences', sentences, done))
    expect(three).toEqual(sentences)
    const [first, second] = TEXTS_BY_LESSON[34]!
    const typed = (done: number) =>
      textPractice('essays', [first!, second!], done).map(({ text }) => text)
    expect(typed(1).join(' ')).toBe(second!.text)
    expect(typed(2).join(' ')).toBe(first!.text)
  })
})
