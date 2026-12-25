import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import KeyboardView from '@/components/keyboard/KeyboardView.vue'
import { fingerPath, handPath, jointsOf, tendonPaths } from '@/domain/keyboard/hand-shape'
import { handsFor } from '@/domain/keyboard/hands'
import { KEY_CENTRES, KEY_ROWS, latinOf, ROW_WIDTH } from '@/domain/keyboard/key-rows'
import { KEY_PLACES } from '@/domain/layouts/key-places'
import { LAYOUTS } from '@/domain/layouts/layouts'
import type { KeyPress, LayoutId } from '@/domain/layouts/types'

const press = (code: string, shift = false): KeyPress => ({ code, shift, option: false })
const both = ['mac', 'windows'] as LayoutId[]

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
  const activeOf = (next: KeyPress | null) =>
    handsFor('mac', next)
      .filter((pose) => pose.isActive)
      .map((pose) => `${pose.hand} ${pose.finger}`)

  it('rest on the home row, and use one finger, or two with Shift', () => {
    expect(activeOf(null)).toEqual([])
    expect(activeOf(press('KeyH'))).toEqual(['right index'])
    expect(activeOf(press('KeyD', true))).toEqual(['left middle', 'right little'])
    expect(activeOf(press('KeyM', true))).toEqual(['left little', 'right index'])
    expect(activeOf(press('Space'))).toEqual(['right thumb'])
  })

  it.each(both)('put the fingertip on the key to press, for every key: %s', (id) => {
    for (const { code, hand, finger } of KEY_PLACES.filter((place) => place.finger !== 'thumb')) {
      const pose = handsFor(id, press(code)).find(
        (one) => one.hand === hand && one.finger === finger,
      )!
      const key = KEY_CENTRES[id].get(code)!
      expect(pose.tip.x, code).toBeCloseTo(key.x)
      expect(Math.abs(pose.tip.y - key.y), code).toBeLessThan(0.5)
      expect(pose.isActive, code).toBe(true)
    }
  })

  it('have their joints in order, narrower towards the tip, and turned with the finger', () => {
    for (const pose of handsFor('mac', press('KeyD', true))) {
      const { tip, end, middle, knuckle } = jointsOf(pose)
      const heights = [tip, end, middle, knuckle].map((joint) => joint.y)
      expect(heights).toEqual([...heights].sort((a, b) => a - b))
      expect(tip.size).toBeLessThan(middle.size)
      expect(middle.size).toBeLessThan(knuckle.size)
      expect(tip).toMatchObject(pose.tip)
    }
    const little = handsFor('mac', press('KeyD', true)).find(
      (pose) => pose.hand === 'right' && pose.finger === 'little',
    )!
    expect(jointsOf(little).middle.turn).toBeGreaterThan(30)
  })

  it.each(both)('move with a far reach, so that no finger stretches: %s', (id) => {
    const lengths = (next: KeyPress | null) =>
      handsFor(id, next).map(({ tip, knuckle }) => Math.hypot(tip.x - knuckle.x, tip.y - knuckle.y))
    const rest = lengths(null)
    for (const { code } of KEY_PLACES) {
      for (const shift of [false, true]) {
        lengths(press(code, shift)).forEach((length, i) => {
          expect(length / rest[i]!, code).toBeLessThan(1.45)
          expect(length / rest[i]!, code).toBeGreaterThan(0.6)
        })
      }
    }
  })

  it('are each one line, the right hand the mirror of the left', () => {
    const numbers = (path: string) => path.match(/-?[\d.]+/g)!.map(Number)
    const poses = handsFor('mac', null)
    const [left, right] = [handPath(poses.slice(0, 5)), handPath(poses.slice(5))]
    expect(left.match(/M/g)).toHaveLength(1)
    const mirrored = numbers(right).map((value, i) => (i % 2 ? value : 1350 - value))
    numbers(left).forEach((value, i) => expect(value).toBeCloseTo(mirrored[i]!, 0))
  })

  it('can be drawn for every press', () => {
    for (const { code } of KEY_PLACES) {
      for (const shift of [false, true]) {
        const poses = handsFor('windows', press(code, shift))
        const paths = [poses.slice(0, 5), poses.slice(5)].flatMap((hand) => [
          handPath(hand),
          ...tendonPaths(hand),
          ...hand.map(fingerPath),
        ])
        expect(paths.join(''), code).not.toMatch(/NaN|Infinity/)
      }
    }
  })
})

describe('the drawn keyboard', () => {
  const draw = (look = { hands: true, latin: true }, id: LayoutId = 'mac') =>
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
    const plain = draw({ hands: false, latin: false })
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
