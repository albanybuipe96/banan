import { readdirSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import KeyboardView from '@/components/keyboard/KeyboardView.vue'
import { handsFor, handsOpacity, pictureName } from '@/domain/keyboard/hands'
import { KEY_CENTRES, KEY_ROWS, latinOf, ROW_WIDTH } from '@/domain/keyboard/key-rows'
import { BACKSPACE_PLACE, KEY_PLACES } from '@/domain/layouts/key-places'
import { LAYOUTS } from '@/domain/layouts/layouts'
import type { KeyPress, LayoutId } from '@/domain/layouts/types'

const press = (code: string, shift = false): KeyPress => ({ code, shift, option: false })
const both = ['mac', 'windows'] as const

describe.each(both)('the whole keyboard: %s', (id) => {
  it('has rows of one width, every typing key once, and no key twice', () => {
    for (const row of KEY_ROWS[id]) {
      expect(row.reduce((sum, key) => sum + key.width, 0)).toBe(ROW_WIDTH)
    }
    const codes = KEY_ROWS[id].flat().map((key) => key.code)
    expect(new Set(codes).size).toBe(codes.length)
    expect(KEY_PLACES.filter(({ code }) => !codes.includes(code))).toEqual([])
  })

  it('names the keys that type nothing', () => {
    for (const { code, name } of KEY_ROWS[id].flat()) {
      expect(Boolean(name), code).toBe(!(code in LAYOUTS[id].characters))
    }
  })
})

describe('the hands', () => {
  const both = (next: KeyPress | null) =>
    handsFor(next).map((pose) => `${pictureName(pose)} ${pose.finger}`)

  it('rest on the home row, and use one finger, or two with Shift', () => {
    expect(both(null)).toEqual(['left-rest null', 'right-rest null'])
    expect(both(press('KeyH'))).toEqual(['left-rest null', 'right-KeyH index'])
    expect(both(press('KeyD', true))).toEqual(['left-KeyD middle', 'right-ShiftRight little'])
    expect(both(press('KeyM', true))).toEqual(['left-ShiftLeft little', 'right-KeyM index'])
    expect(both(press('Space'))).toEqual(['left-rest null', 'right-Space thumb'])
  })

  it('grow fainter step by step, and are still there at the faintest', () => {
    const steps = [0, 25, 50, 75, 100].map(handsOpacity)
    expect(steps[0]).toBe(0.26)
    expect(steps).toEqual([...steps].sort((a, b) => b - a))
    expect(steps.at(-1)).toBeCloseTo(0.07)
  })

  it('have a picture for every press, and no picture that is never shown', () => {
    const presses = [
      press(BACKSPACE_PLACE.code),
      ...KEY_PLACES.flatMap(({ code }) => [press(code), press(code, true)]),
    ]
    const needed = new Set([null, ...presses].flatMap((next) => handsFor(next).map(pictureName)))
    const files = readdirSync('src/assets/hands').map((file) => file.replace('.webp', ''))
    expect(files.sort()).toEqual([...needed].sort())
  })

  it('fit both keyboards: each key they reach is in the same place on each', () => {
    for (const code of [
      ...KEY_PLACES.map((place) => place.code),
      'Backspace',
      'ShiftLeft',
      'ShiftRight',
    ]) {
      if (code === 'Space') continue
      expect(KEY_CENTRES.windows.get(code), code).toEqual(KEY_CENTRES.mac.get(code))
    }
  })
})

describe('the drawn keyboard', () => {
  const draw = (look = { hands: true, faintness: 0, latin: true }, id: LayoutId = 'mac-apple') =>
    mount(KeyboardView, {
      props: { layout: LAYOUTS[id], learned: ['ب', 'ت'], next: null, wrongCode: null, look },
    })
  const key = (keyboard: ReturnType<typeof draw>, code: string) =>
    keyboard.find(`[data-code="${code}"]`)

  it('writes Arabic, Shift and Latin on a key, and what is not learned faintly', () => {
    const keyboard = draw()
    const texts = ['main', 'shift', 'latin'].map((part) =>
      key(keyboard, 'KeyD').find(`.key-${part}`),
    )
    expect(texts.map((text) => text.text())).toEqual(['ي', 'ى', 'D'])
    expect(texts[0]!.classes()).toContain('unknown')
    expect(key(keyboard, 'KeyF').find('.key-main').classes()).not.toContain('unknown')
  })

  it('leaves out the Latin letters and the hands when asked', () => {
    const plain = draw({ hands: false, faintness: 0, latin: false })
    expect(
      plain
        .findAll('.key-latin')
        .map((latin) => latin.text())
        .join(''),
    ).toBe('')
    expect(plain.find('.hands').exists()).toBe(false)
    expect(draw().find('.hands').exists()).toBe(true)
  })

  it('does not write a Windows digit twice', () => {
    expect(key(draw(undefined, 'windows'), 'Digit3').text()).toBe('3#')
    expect(latinOf('Digit3')).toBe('3')
  })

  it('goes down and up with the real keys', async () => {
    const keyboard = draw()
    const send = async (type: string, code: string, key_ = '') => {
      window.dispatchEvent(new KeyboardEvent(type, { code, key: key_ }))
      await nextTick()
    }
    const isDown = (code: string) => key(keyboard, code).classes().includes('pressed')
    await send('keydown', 'KeyF')
    await send('keydown', 'ShiftLeft')
    expect([isDown('KeyF'), isDown('ShiftLeft'), isDown('KeyJ')]).toEqual([true, true, false])
    await send('keyup', 'KeyF')
    expect([isDown('KeyF'), isDown('ShiftLeft')]).toEqual([false, true])
    // a Mac keeps quiet about keys that come up while ⌘ is held
    await send('keydown', 'KeyC')
    await send('keyup', 'MetaLeft', 'Meta')
    expect(keyboard.findAll('.pressed')).toHaveLength(0)
    await send('keydown', 'KeyF')
    window.dispatchEvent(new Event('blur'))
    await nextTick()
    expect(isDown('KeyF')).toBe(false)
  })
})
