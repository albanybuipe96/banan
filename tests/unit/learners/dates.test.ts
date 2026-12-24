import { expect, it } from 'vitest'
import { localDay } from '@/domain/dates'

it("a day is the learner's own, not London's", () => {
  expect(localDay(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  expect(localDay(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
})
