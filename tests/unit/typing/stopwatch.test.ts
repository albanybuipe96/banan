import { describe, expect, it } from 'vitest'
import { withArabicDigits } from '@/domain/arabic-digits'
import { clockFace, started, STOPPED, stopped, timeOn } from '@/domain/typing/stopwatch'

describe('the clock', () => {
  it('counts only while it runs', () => {
    const running = started(STOPPED, 1000)
    expect(timeOn(running, 4000)).toBe(3000)
    // starting what already runs changes nothing
    expect(started(running, 2000)).toBe(running)
    const paused = stopped(running, 4000)
    expect(timeOn(paused, 99_000)).toBe(3000)
    expect(timeOn(started(paused, 100_000), 102_000)).toBe(5000)
  })

  it('is read as minutes and seconds, with hours when there are any', () => {
    expect([0, 999, 65_000, 3_599_999, 3_725_000].map(clockFace)).toEqual([
      '00:00',
      '00:00',
      '01:05',
      '59:59',
      '1:02:05',
    ])
    expect(withArabicDigits('01:05')).toBe('٠١:٠٥')
  })
})
