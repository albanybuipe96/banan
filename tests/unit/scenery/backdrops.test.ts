import { describe, expect, it } from 'vitest'
import type { Backdrop } from '@/scenery/backdrop'
import { Pace } from '@/scenery/pace'
import { Stars } from '@/scenery/stars'
import { Valley } from '@/scenery/valley'
import { HOURS, hourAt, isDim, type HourId } from '@/scenery/valley-hours'
import { fakeBrush, withFakeCanvas } from '../../helpers/fake-brush'

withFakeCanvas()

const SIZE = { width: 300, height: 200 }
const show = (backdrop: Backdrop) => {
  const { brush, made } = fakeBrush()
  backdrop.show(brush)
  const count = (name: string) => made.filter((one) => one.name === name).length
  expect(count('save')).toBe(count('restore'))
  return made
}
const pass = (backdrop: Backdrop, ms: number) => {
  for (let i = 0; i < ms; i += 50) backdrop.move(50)
}

describe.each([
  ['the stars', () => new Stars()],
  ['the valley', () => new Valley()],
])('%s', (_, make) => {
  it('are lively when something is typed, finished or missed, and come to rest', () => {
    const backdrop: Backdrop = make()
    backdrop.fit(SIZE, 1)
    pass(backdrop, 5000)
    expect(backdrop.isLively).toBe(false)
    for (const act of [() => backdrop.travel(5), () => backdrop.shine(), () => backdrop.shade()]) {
      act()
      backdrop.move(20)
      expect(backdrop.isLively).toBe(true)
      expect(show(backdrop).length).toBeGreaterThan(10)
      pass(backdrop, 8000)
      expect(backdrop.isLively).toBe(false)
    }
  })
})

describe('the valley', () => {
  it.each(Object.keys(HOURS) as HourId[])('is painted whole at every hour: %s', (hour) => {
    const valley = new Valley()
    valley.fit(SIZE, 1)
    valley.turnTo(hour)
    for (let i = 0; i < 20; i++) {
      valley.move(800)
      show(valley)
    }
  })

  it('goes with the clock, and is dim from the evening to the dawn', () => {
    const at = (time: string) => hourAt(new Date(`2026-12-25T${time}:00`))
    const times = ['04:59', '05:00', '08:00', '16:29', '16:30', '19:00', '23:59']
    expect(times.map(at)).toEqual(['night', 'dawn', 'day', 'day', 'dusk', 'night', 'night'])
    expect((Object.keys(HOURS) as HourId[]).filter(isDim)).toEqual(['dusk', 'night'])
  })
})

describe('the pace', () => {
  /** Pictures in ten seconds, where showing one makes the next frame late. */
  const pictures = (cost: number, isLively: boolean) => {
    const pace = new Pace()
    let shown = 0
    for (let now = 1000; now < 11_000;) {
      const isShown = pace.next(now, isLively) !== null
      if (isShown) shown++
      now += isShown ? Math.max(cost, 16.7) : 16.7
    }
    return shown / 10
  }

  it('is quicker while something happens', () => {
    expect(pictures(2, true)).toBeCloseTo(30, -0.5)
    expect(pictures(2, false)).toBeCloseTo(20, -0.5)
  })

  it('leaves most of the time to the typing where a picture is slow', () => {
    for (const cost of [40, 80, 200]) expect(pictures(cost, true) * cost).toBeLessThan(450)
  })
})
