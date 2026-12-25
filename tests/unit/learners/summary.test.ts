import { expect, it } from 'vitest'
import { summaryOf } from '@/domain/learners/summary'
import { practice } from '../../helpers/learning'

it("sums up one learner's practices, with speed from words only", () => {
  const { attempt } = practice('a')
  const all = [
    { ...attempt, part: '1-keys', speed: 90 },
    { ...attempt, part: '2-words', speed: 25 },
    { ...attempt, part: '2-words', speed: 18, accuracy: 0.8 },
    { ...attempt, learnerId: 'b', part: '2-words', speed: 60, accuracy: 0.5 },
  ]
  expect(summaryOf(all, 'a')).toEqual({
    practices: 3,
    bestSpeed: 25,
    accuracy: expect.closeTo((0.97 + 0.97 + 0.8) / 3),
  })
  expect(summaryOf(all, 'a', '2026-12-25').practices).toBe(0)
  expect(summaryOf(all, 'c')).toEqual({ practices: 0, bestSpeed: 0, accuracy: 0 })
})
