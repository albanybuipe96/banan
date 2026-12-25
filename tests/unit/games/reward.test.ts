import { describe, expect, it } from 'vitest'
import type { Attempt, GameScore } from '../../../shared/learning'
import { TEXTS_BY_LESSON } from '@/content/texts/texts-by-lesson'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { seededRandom } from '@/domain/drills/random'
import { rewardGame, rewardWaiting, rewardWords } from '@/domain/games/reward'
import { wordsOf } from '@/domain/own-texts/text-to-type'
import { keysLearnedBy, LESSONS, newKeysOf } from '@/domain/path/lessons'
import { USUAL_TERMS } from '@/domain/path/mastery'

const wordsFor = (lesson: number, seed = 1) => {
  const texts = (TEXTS_BY_LESSON[lesson] ?? []).map(({ text }) => wordsOf(text))
  return rewardWords(lesson, { words: WORDS_BY_LESSON, texts }, 200, seededRandom(seed))
}

describe('the words of a reward', () => {
  it('need only keys mastered by then, in every lesson', () => {
    for (let lesson = 1; lesson <= LESSONS.length; lesson++) {
      const learned = new Set(keysLearnedBy(lesson))
      const words = wordsFor(lesson)
      expect(words).toHaveLength(200)
      const strange = words.filter((word) => [...word].some((one) => !learned.has(one)))
      expect(strange, `${lesson}`).toEqual([])
      expect(new Set(words).size, `${lesson}`).toBeGreaterThanOrEqual(12)
    }
  })

  it('lean on the new keys, all of them, among the older ones', () => {
    for (let lesson = 1; lesson <= 25; lesson++) {
      const words = wordsFor(lesson)
      const keys = newKeysOf(lesson)
      const share = words.filter((word) => keys.some((key) => word.includes(key))).length / 200
      expect(share, `${lesson}`).toBeGreaterThan(0.55)
      if (lesson > 2) expect(share, `${lesson}`).toBeLessThan(0.9)
      for (const key of keys) expect(words.join(' '), `${lesson}`).toContain(key)
    }
  })

  it('are of the lesson’s own texts where it teaches no key', () => {
    const own = new Set(TEXTS_BY_LESSON[29]!.flatMap(({ text }) => wordsOf(text)))
    const share = wordsFor(29).filter((word) => own.has(word)).length / 200
    expect(share).toBeGreaterThan(0.6)
  })

  it('begin short', () => {
    expect(
      Math.max(
        ...wordsFor(16)
          .slice(0, 8)
          .map((word) => word.length),
      ),
    ).toBeLessThanOrEqual(4)
  })
})

describe('a reward', () => {
  const attempt = (part: string, minute: number, changes: Partial<Attempt> = {}): Attempt => ({
    ...{ learnerId: 'a', part, accuracy: 1, speed: 30 },
    at: `2026-12-25T10:${String(minute).padStart(2, '0')}:00.000Z`,
    ...changes,
  })
  const waiting = (attempts: Attempt[], scores: GameScore[] = [], terms = USUAL_TERMS) =>
    rewardWaiting(attempts, scores, 'a', terms)
  const FIRST = [attempt('1-keys', 1), attempt('1-keys', 2)]
  const played = (minute: number, changes: Partial<GameScore> = {}): GameScore => ({
    ...{ learnerId: 'a', game: 'rain', score: 3, at: `2026-12-25T10:0${minute}:00.000Z` },
    ...changes,
  })

  it('waits when a lesson is finished, not a part of it', () => {
    expect(waiting([])).toBeNull()
    expect(waiting(FIRST.slice(0, 1))).toBeNull()
    expect(waiting(FIRST)).toEqual({ lesson: 1, kind: 'keys' })
    const keys = [...FIRST, attempt('2-keys', 3), attempt('2-keys', 4)]
    expect(waiting(keys)).toBeNull()
    const words = [...keys, attempt('2-words', 5), attempt('2-words', 6)]
    expect(waiting(words)).toEqual({ lesson: 2, kind: 'words' })
  })

  it('comes once: not for a lesson finished before, nor for one before the learner’s place', () => {
    expect(waiting([...FIRST, attempt('1-keys', 3)])).toBeNull()
    expect(waiting(FIRST, [], { ...USUAL_TERMS, startsAt: 3 })).toBeNull()
  })

  it('goes when its game is played, or when the learner goes on', () => {
    expect(waiting(FIRST, [played(3)])).toBeNull()
    expect(waiting([...FIRST, attempt('2-keys', 3)])).toBeNull()
  })

  it('stays for an older game, another game, and another learner', () => {
    const others = [played(1), played(3, { game: 'journey' }), played(3, { learnerId: 'b' })]
    const theirs = attempt('2-keys', 5, { learnerId: 'b' })
    expect(waiting([...FIRST, theirs], others)).not.toBeNull()
  })

  it('comes after the tashkīl and the texts too', () => {
    const last = (part: string) => [attempt(part, 1), attempt(part, 2)]
    const terms = { ...USUAL_TERMS, startsAt: 26 }
    expect(waiting(last('26-sentences'), [], terms)?.lesson).toBe(26)
    expect(waiting([...last('24-keys'), ...last('24-words')], [], terms)?.lesson).toBe(24)
    expect(waiting(last('own-x'), [], terms)).toBeNull()
  })

  it('is another game than the last', () => {
    for (let lesson = 1; lesson < 35; lesson++) {
      expect(rewardGame(lesson)).not.toBe(rewardGame(lesson + 1))
    }
  })
})
