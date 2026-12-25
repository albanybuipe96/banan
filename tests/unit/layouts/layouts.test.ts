import { describe, expect, it } from 'vitest'
import { KEY_PLACES, placeOf } from '@/domain/layouts/key-places'
import { charactersOf, LAYOUTS, pressFor, suggestLayout } from '@/domain/layouts/layouts'
import type { LayoutId } from '@/domain/layouts/types'
import { keysLearnedBy, LESSONS } from '@/domain/path/lessons'

const { mac: pc, 'mac-apple': mac, windows } = LAYOUTS
const press = (code: string, held: 'shift' | 'option' | null = null) => ({
  code,
  shift: held === 'shift',
  option: held === 'option',
})
const SHARED = 'ضصثقفغعهخحجشسيبلاتنمك'
const TASHKEEL = [...'\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652']

describe('the layouts', () => {
  it('put the index fingers on ب and ت', () => {
    for (const layout of [pc, mac, windows]) {
      for (const letter of 'بت') {
        const place = placeOf(pressFor(layout, letter)!.code)!
        expect(place).toMatchObject({ row: 'home', finger: 'index' })
      }
      expect(placeOf(pressFor(layout, 'ب')!.code)!.hand).toBe('left')
      expect(placeOf(pressFor(layout, 'ت')!.code)!.hand).toBe('right')
    }
  })

  it('share 21 letters, so the first seven lessons are the same on both', () => {
    const everyLetter = keysLearnedBy(15)
    const same = everyLetter.filter(
      (letter) => pressFor(mac, letter)!.code === pressFor(windows, letter)!.code,
    )
    expect(new Set([...SHARED].filter((letter) => !same.includes(letter)))).toEqual(new Set())
    expect(keysLearnedBy(7).every((letter) => SHARED.includes(letter))).toBe(true)
  })

  it.each(['mac', 'mac-apple', 'windows'] as LayoutId[])(
    'type every Arabic letter and mark: %s',
    (id) => {
      for (const character of [...'ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي،؛؟ـ', ...TASHKEEL]) {
        const found = pressFor(LAYOUTS[id], character)
        expect(found, character).not.toBeNull()
        expect(charactersOf(LAYOUTS[id], found!)).toBe(character)
      }
    },
  )

  it('differ where the keyboards do', () => {
    expect(charactersOf(mac, press('KeyV'))).toBe('د')
    expect(charactersOf(windows, press('KeyV'))).toBe('ر')
    expect(charactersOf(mac, press('Digit1'))).toBe('١')
    expect(charactersOf(windows, press('Digit1'))).toBe('1')
    expect(charactersOf(windows, press('KeyB'))).toBe('لا')
    expect(charactersOf(mac, press('KeyH', 'option'))).toBe('\u0670')
    expect(pressFor(windows, '\u0670')).toBeNull()
  })

  it.each(['mac', 'mac-apple', 'windows'] as LayoutId[])(
    'have a key for everything taught: %s',
    (id) => {
      for (const key of keysLearnedBy(LESSONS.length)) {
        expect(pressFor(LAYOUTS[id], key), key).not.toBeNull()
      }
      expect(pressFor(LAYOUTS[id], '٣')).toEqual(press('Digit3'))
      expect(pressFor(LAYOUTS[id], 'x')).toBeNull()
    },
  )

  it('teach the taṭwīl with Shift and the hyphen on a Mac, and take the other key too', () => {
    expect(pressFor(mac, 'ـ')).toEqual(press('Minus', 'shift'))
    expect(charactersOf(mac, press('Backquote'))).toBe('ـ')
  })

  it("puts the letters on a Mac where the maintainer's picture has them", () => {
    const rows = [
      [
        'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0',
        'ذ١٢٣٤٥٦٧٨٩٠',
      ],
      [
        'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight',
        'ضصثقفغعهخحجد',
      ],
      ['KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote', 'شسيبلاتنمكط'],
      ['KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash', 'ئءؤرلاىةوزظ'],
    ]
    for (const [codes, letters] of rows) {
      const typed = codes!.split(' ').map((code) => charactersOf(pc, press(code)))
      expect(typed.join('')).toBe(letters)
    }
    expect([pc.keys, mac.keys, windows.keys]).toEqual(['mac', 'mac', 'windows'])
  })

  it('type nothing for other keys', () => {
    expect(charactersOf(mac, press('Escape'))).toBeNull()
    expect(charactersOf(mac, press('KeyF', 'shift'))).toBeNull()
    expect(charactersOf(mac, press('Space', 'shift'))).toBe(' ')
  })

  it('know the place of every key they name', () => {
    const codes = KEY_PLACES.map((place) => place.code).sort()
    expect(Object.keys(mac.characters).sort()).toEqual(codes)
    expect(Object.keys(windows.characters).sort()).toEqual(codes)
  })

  it('are suggested by the system', () => {
    expect(suggestLayout('darwin')).toBe('mac')
    expect(suggestLayout('MacIntel')).toBe('mac')
    expect(suggestLayout('win32')).toBe('windows')
    expect(suggestLayout('Linux x86_64')).toBe('windows')
  })
})
