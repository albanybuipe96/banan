import { describe, expect, it } from 'vitest'
import { textPractice } from '@/domain/drills/text-practice'
import { sittingFrom } from '@/domain/own-texts/sitting'
import { pageLengthFor } from '@/domain/text-size'

describe('the size of the texts', () => {
  const words = Array.from({ length: 400 }, () => 'كتاب')
  it('leaves less of them on a page when they are large', () => {
    expect([pageLengthFor('small'), pageLengthFor('usual')]).toEqual([200, 200])
    const large = pageLengthFor('large')
    expect(large).toBeLessThan(140)
    const text = { text: words.join(' '), source: 'س' }
    const pages = textPractice('essays', [text], 0, large).map((page) => page.text)
    expect(Math.max(...pages.map((page) => page.length))).toBeLessThanOrEqual(large)
    expect(pages.join(' ')).toBe(text.text)
    const { pages: own, next } = sittingFrom(words, 0, large)!
    expect(Math.max(...own.map((page) => page.length))).toBeLessThanOrEqual(large)
    expect(next).toBe(own.join(' ').split(' ').length)
  })
})
