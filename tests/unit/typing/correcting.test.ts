import { describe, expect, it } from 'vitest'
import { eraseLast, LONGEST_RUN_ON, mustCorrect, typeOn } from '@/domain/typing/correcting'
import { resultOf } from '@/domain/typing/results'
import { isFinished, startSession, type TypingSession } from '@/domain/typing/session'
import { textRuns } from '@/domain/typing/text-runs'

const type = (session: TypingSession, text: string) =>
  [...text].reduce((after, key) => typeOn(after, key, (after.lastPressAt ?? 0) + 100), session)
const erase = (session: TypingSession, times = 1) =>
  Array.from({ length: times }).reduce<TypingSession>(
    (after) => eraseLast(after, after.lastPressAt! + 100),
    session,
  )

describe('typing a whole text', () => {
  it('goes on after a mistake, and shows it where it is', () => {
    const session = type(startSession('كتب الدرس', true), 'كبب ا')
    expect(session.position).toBe(5)
    expect(textRuns(session).map((run) => [run.state, run.text])).toEqual([
      ['typed', 'ك'],
      ['mistake', 'ت'],
      ['typed', 'ب ا'],
      ['next', 'ل'],
      ['waiting', 'درس'],
    ])
  })

  it('counts a corrected mistake once, and what was erased with it not twice', () => {
    const wrong = type(startSession('كتب', true), 'كبب')
    expect(isFinished(wrong)).toBe(false)
    const done = type(erase(wrong, 2), 'تب')
    expect(isFinished(done)).toBe(true)
    expect(resultOf([done]).accuracy).toBeCloseTo(3 / 4)
    // but the way back took its time
    expect(done.time).toBe(600)
  })

  it('stops answering a while after a mistake, until it is corrected', () => {
    const text = 'ابتثجحخدذرزسشصضط'
    const far = type(startSession(text, true), `ت${text.slice(1)}`)
    expect(far.position).toBe(LONGEST_RUN_ON + 1)
    expect(mustCorrect(far)).toBe(true)
    // the keys that didn't answer aren't counted
    expect(far.rightPresses + far.wrongPresses).toBe(LONGEST_RUN_ON + 1)
    expect(mustCorrect(erase(far))).toBe(false)
  })

  it('takes the لا key as two letters, right or wrong one by one', () => {
    expect(typeOn(startSession('لا', true), 'لا', 0).rightPresses).toBe(2)
    const half = typeOn(startSession('له', true), 'لا', 0)
    expect([half.rightPresses, [...half.mistakes!]]).toEqual([1, [1]])
  })

  it('erases nothing before the beginning, and nothing where texts wait', () => {
    const start = startSession('كتب', true)
    expect(eraseLast(start, 0)).toBe(start)
    const drill = { ...startSession('كتب'), position: 1 }
    expect(eraseLast(drill, 0)).toBe(drill)
  })
})
