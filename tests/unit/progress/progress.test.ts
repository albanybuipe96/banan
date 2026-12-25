import { describe, expect, it } from 'vitest'
import type { Attempt, KeyDay } from '../../../shared/learning'
import { LAYOUTS } from '@/domain/layouts/layouts'
import { practiceDays } from '@/domain/progress/by-day'
import { accuracyTicks, plot, span, speedTicks } from '@/domain/progress/chart'
import { keyStates, totalsSince } from '@/domain/progress/key-state'
import { dayBefore, daysBetween, firstDayOf } from '@/domain/progress/periods'
import { t } from '@/strings'

const attempt = (day: string, part: string, accuracy: number, speed: number): Attempt => ({
  learnerId: 'a',
  part,
  accuracy,
  speed,
  // the learner's own noon, whatever the computer's time zone
  at: new Date(`${day}T12:00:00`).toISOString(),
})
const key = (character: string, presses: number, slips: number, each: number, day = '2026-12-24') =>
  ({ learnerId: 'a', character, day, presses, slips, time: presses * each }) satisfies KeyDay

describe('the days of practice', () => {
  const all = [
    attempt('2026-12-24', '2-words', 0.9, 20),
    attempt('2026-12-22', '1-keys', 1, 90),
    attempt('2026-12-24', '2-keys', 1, 80),
    attempt('2026-12-24', 'own-x', 0.8, 30),
    { ...attempt('2026-12-24', '2-words', 0, 0), learnerId: 'b' },
  ]

  it('are in order, with speed from words and texts only', () => {
    expect(practiceDays(all, 'a', '')).toEqual([
      { day: '2026-12-22', practices: 1, accuracy: 1, speed: null },
      { day: '2026-12-24', practices: 3, accuracy: expect.closeTo(0.9), speed: 25 },
    ])
    expect(practiceDays(all, 'a', '2026-12-23')).toHaveLength(1)
  })

  it('are counted over months and years', () => {
    expect(dayBefore('2026-03-01', 1)).toBe('2026-02-28')
    expect(daysBetween('2025-12-30', '2026-01-02')).toBe(3)
    expect(firstDayOf('fortnight', '2026-12-25')).toBe('2026-12-12')
    expect('2020-01-01' >= firstDayOf('all', '2026-12-25')).toBe(true)
    expect(t.progress.date('2026-12-05')).toBe('٥ ديسمبر')
  })
})

describe('a chart', () => {
  const area = {
    isRightToLeft: true,
    width: 110,
    height: 120,
    right: 10,
    left: 0,
    top: 10,
    bottom: 10,
  }

  it('goes from the first practice, on the right, to today, on the left', () => {
    const values = [
      { day: '2026-12-05', value: 0 },
      { day: '2026-12-15', value: 10 },
    ]
    const across = span(values, '2026-12-25')
    expect(across).toEqual(['2026-12-05', '2026-12-25'])
    const { points } = plot(values, [0, 10], across, area)
    expect(points.map(({ x, y }) => [x, y])).toEqual([
      [100, 110],
      [50, 10],
    ])
    const { points: inEnglish } = plot(values, [0, 10], across, { ...area, isRightToLeft: false })
    expect(inEnglish.map(({ x }) => x)).toEqual([0, 50])
    // a first day alone is not stretched over the whole chart
    expect(span([{ day: '2026-12-25', value: 1 }], '2026-12-25')[0]).toBe('2026-12-19')
  })

  it('has round numbers that hold every value', () => {
    expect(speedTicks([])).toEqual([0, 5, 10, 15])
    expect(speedTicks([31])).toEqual([0, 20, 40, 60])
    expect(speedTicks([400]).at(-1)).toBeGreaterThanOrEqual(400)
    expect(accuracyTicks([0.97, 1])).toEqual([0.9, 0.95, 1])
    expect(accuracyTicks([0.72])[0]).toBe(0.7)
  })
})

describe('the state of the keys', () => {
  const states = (days: KeyDay[]) => keyStates(LAYOUTS.mac, totalsSince(days, 'a', ''))

  it('is by accuracy, from mastered to often missed', () => {
    const found = states([key('ب', 100, 5, 300), key('ت', 100, 8, 300), key('ل', 100, 40, 300)])
    expect([found.KeyF, found.KeyJ, found.KeyG].map((one) => one!.level.accuracy)).toEqual([
      0, 1, 3,
    ])
    expect(found.KeyQ).toBeUndefined()
  })

  it("is by time against the learner's own usual key", () => {
    const slow = states([key('ب', 50, 0, 900), key('ت', 50, 0, 900), key('ل', 50, 0, 1500)])
    expect([slow.KeyF, slow.KeyG].map((one) => one!.level.speed)).toEqual([0, 1])
  })

  it('adds up what one key types, a digit in either form too, and judges nothing by a few', () => {
    const found = states([
      key('ا', 20, 0, 300),
      key('أ', 20, 10, 300),
      key('٣', 6, 0, 1),
      key('3', 3, 0, 1),
    ])
    expect(found.KeyH!.characters.map(({ character }) => character)).toEqual(['ا', 'أ'])
    expect(found.KeyH!.level.accuracy).toBe(3)
    expect(found.Digit3!.characters).toHaveLength(2)
    expect(found.Digit3!.level).toEqual({ accuracy: null, speed: null })
  })

  it('leaves out other learners and older days', () => {
    const days = [key('ب', 10, 0, 1, '2026-11-01'), { ...key('ب', 10, 0, 1), learnerId: 'b' }]
    expect(totalsSince(days, 'a', '2026-12-01')).toEqual({})
  })
})
