import { describe, expect, it } from 'vitest'
import { seededRandom } from '@/domain/drills/random'
import { countWords, lineSource, wordOrder, type WordSources } from '@/domain/games/words'

const LETTERS = [...'بتالينسمشكعفهقوردةحج']
const sources = (changes: Partial<WordSources> = {}): WordSources => ({
  lessons: ['باب', 'سلام عليكم', 'كتاب', 'ظلم', 'لا', 'قلم'],
  own: ['قال الشافعي: من تعلم الفقه، من تعلم العلم'.split(' ')],
  texts: [],
  learned: LETTERS,
  weak: [],
  random: seededRandom(3),
  ...changes,
})

describe('the words of the games', () => {
  it('have only learned letters, without the signs around them', () => {
    const order = wordOrder(sources(), 13)
    expect(order).toContain('الشافعي')
    expect(order).toContain('الفقه')
    expect(order).toContain('عليكم')
    expect(order).not.toContain('ظلم')
    expect(countWords(sources())).toBe(12)
    // a word of the lessons in the learner's text is still one word
    expect(countWords(sources({ own: [['باب', 'كتاب']] }))).toBe(6)
    expect(countWords(sources({ learned: ['ب', 'ت'] }))).toBe(0)
  })

  it('come again only after all the others', () => {
    const all = countWords(sources())
    for (let seed = 0; seed < 20; seed++) {
      const order = wordOrder(sources({ random: seededRandom(seed) }), all * 3)
      for (let round = 0; round < 3; round++) {
        expect(new Set(order.slice(round * all, (round + 1) * all)).size).toBe(all)
      }
    }
  })

  it('begin short, and come more often with a weak letter', () => {
    const lessons = ['باب', 'تين', 'سنة', 'سمك', 'المسلمات', 'اليتيمات', 'بنت', 'شمس', 'كلب']
    const place = (weak: string[]) =>
      Array.from({ length: 60 }, (_, seed) =>
        wordOrder(sources({ lessons, own: [], weak, random: seededRandom(seed) }), 9),
      ).reduce((sum, order) => sum + order.indexOf('شمس'), 0)
    expect(place(['ش'])).toBeLessThan(place([]) * 0.8)
    const order = wordOrder(sources({ lessons, own: [] }), 9)
    expect(order.slice(-2).sort()).toEqual(['المسلمات', 'اليتيمات'].sort())
  })
})

describe('the lines of the games', () => {
  it('are stretches of real text, each once', () => {
    const line = lineSource(sources(), ['باب'])
    const found = Array.from({ length: 5 }, () => line(3))
    const text = 'قال الشافعي من تعلم الفقه من تعلم العلم'
    for (const one of found) expect(text).toContain(one)
    expect(new Set(found).size).toBe(5)
  })

  it('are words in a row where no text is known well enough', () => {
    const line = lineSource(sources({ own: [], learned: ['ب', 'ا'] }), ['باب', 'اب', 'بابا'])
    expect([line(2), line(2)]).toEqual(['باب اب', 'بابا باب'])
  })
})
