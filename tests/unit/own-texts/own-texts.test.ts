import { describe, expect, it } from 'vitest'
import { LONGEST_PAGE } from '@/domain/drills/text-practice'
import { LAYOUTS, pressFor } from '@/domain/layouts/layouts'
import type { LayoutId } from '@/domain/layouts/types'
import { PAGES_IN_A_SITTING, sittingFrom } from '@/domain/own-texts/sitting'
import { hasOrnaments, leftOut, titleFrom, wordsToType } from '@/domain/own-texts/text-to-type'

const canTypeOn = (id: LayoutId) => (character: string) => pressFor(LAYOUTS[id], character) !== null
const type = (text: string, withMarks = false, id: LayoutId = 'mac') =>
  wordsToType(text, withMarks, canTypeOn(id)).filter(Boolean).join(' ')

describe("a learner's own text", () => {
  it('is typed without its marks and taṭwīl, or with them', () => {
    const text = 'العِلْمُ  نُورٌ\n\nفي الـحديث'
    expect(type(text)).toBe('العلم نور في الحديث')
    expect(type(text, true)).toBe('العِلْمُ نُورٌ في الـحديث')
    expect([hasOrnaments(text), hasOrnaments('نـور'), hasOrnaments('نور')]).toEqual([
      true,
      true,
      false,
    ])
  })

  it('spells out what is one sign', () => {
    expect(type('محمد ﷺ وأنس ﵁')).toBe('محمد صلى الله عليه وسلم وأنس رضي الله عنه')
    // glyphs, as copied from a PDF, and a hamza written apart from its alif
    expect(type('ﻻ ﺑﺄﺱ')).toBe('لا بأس')
    expect(type('ا\u0654مر')).toBe('أمر')
  })

  it('uses the signs of the keyboard in use, and leaves out what has none', () => {
    expect(type('قال: «نعم» — ثم')).toBe('قال: "نعم" - ثم')
    expect(type('قال: «نعم»', false, 'mac-apple')).toBe('قال: «نعم»')
    expect(type('هٰذا', true)).toBe('هذا')
    expect(type('هٰذا', true, 'mac-apple')).toBe('هٰذا')
    expect(type('كتاب (see PDF) نافع © في ٣ أجزاء')).toBe('كتاب نافع في ٣ أجزاء')
    expect(type(`قبل ${'ـ'.repeat(200)} بعد`, true)).toBe('قبل بعد')
    expect(leftOut('كتاب «PDF» نُور\u200f ﷺ', canTypeOn('mac'))).toEqual(['P', 'D', 'F'])
  })

  it('gives only what every keyboard can type', () => {
    const text = 'وَقَالَ: «إِنَّ ٱلْعِلْمَ – كَمَا قِيلَ… – نُورٌ!» ‘نعم’ ﴿١﴾ 50% [هـ] ﷻ'
    for (const id of ['mac', 'mac-apple', 'windows'] as const) {
      for (const withMarks of [true, false]) {
        for (const one of type(text, withMarks, id)) expect(canTypeOn(id)(one), one).toBe(true)
      }
    }
  })

  it('is called after how it begins', () => {
    expect(titleFrom('قَالَ الإِمَامُ مالك، رحمه الله: ليس العلم بكثرة')).toBe(
      'قال الإمام مالك، رحمه الله: ليس',
    )
    expect(titleFrom('نور،')).toBe('نور')
    expect(titleFrom('ا'.repeat(90))).toHaveLength(40)
  })
})

describe('a long text', () => {
  const words = Array.from({ length: 700 }, (_, index) => `كلمة${index}`)

  it('is typed in sittings that lose and repeat nothing', () => {
    const typed: string[] = []
    let place = 0
    let sittings = 0
    while (place < words.length) {
      const sitting = sittingFrom(words, place)!
      expect(sitting.pages.every((page) => page.length <= LONGEST_PAGE)).toBe(true)
      typed.push(...sitting.pages)
      place = sitting.next
      sittings++
    }
    expect(typed.join(' ')).toBe(words.join(' '))
    expect(sittings).toBeGreaterThan(5)
    expect(sittingFrom(words, 0)!.pages).toHaveLength(PAGES_IN_A_SITTING)
    // and then from the beginning again
    expect(sittingFrom(words, place)).toEqual(sittingFrom(words, 0))
  })

  it('never cuts what stands for one sign', () => {
    const many = Array.from({ length: 200 }, () => 'صلى الله عليه وسلم')
    const { next } = sittingFrom(many, 0)!
    expect(sittingFrom(many, next)!.pages[0]).toMatch(/^صلى الله عليه وسلم/)
    const typed = sittingFrom(many, 0)!.pages.join(' ').split(' ').length
    expect(next * 4).toBeLessThanOrEqual(typed)
  })

  it('counts its places over words that are left out', () => {
    const some = words.flatMap((word) => ['', word])
    const { pages, next } = sittingFrom(some, 0)!
    expect(some[next - 1]).toBe(pages.join(' ').split(' ').at(-1))
    expect(sittingFrom(['', ''], 0)).toBeNull()
  })
})
