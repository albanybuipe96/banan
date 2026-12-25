import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Chain } from '@/domain/games/chain'
import { wordOf } from '@/domain/games/chain'
import type { Journey } from '@/domain/games/journey'
import type { Rain } from '@/domain/games/rain'
import { pressFor } from '@/domain/layouts/layouts'
import { paceOf } from '@/domain/learners/games'
import { useGameStore } from '@/stores/game-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useTextsStore } from '@/stores/texts-store'
import { fakeStorage, practice } from '../../helpers/learning'

let calls: string[]
beforeEach(async () => {
  setActivePinia(createPinia())
  const fake = fakeStorage()
  calls = fake.calls
  const learning = useLearningStore()
  await learning.start(fake.storage)
  await learning.addLearner('سعاد', 'mac')
})
const startAt = (lesson: number) =>
  useLearningStore().changeLearner(useLearningStore().learnerId!, { startsAt: lesson })

const type = (text: string) => {
  for (const one of text) useGameStore().press(pressFor(useLearningStore().layout, one)!)
}
const lose = () => {
  const game = useGameStore()
  for (let i = 0; !game.isOver && i < 5000; i++) game.tick(100)
}

describe('the games', () => {
  it('wait for enough words, and use only the letters learned', async () => {
    const game = useGameStore()
    expect([game.canPlay('chain'), game.canPlay('journey')]).toEqual([false, true])
    await startAt(4)
    expect(game.canPlay('chain')).toBe(true)
    game.start('chain', 1)
    const letters = new Set(game.game!.setup.words.join(''))
    expect([...letters].filter((one) => !'بتالين'.includes(one))).toEqual([])
    expect(game.learned.join('')).toBe('بتالين')
  })

  it("have the learner's own words too, half of them", async () => {
    await startAt(16)
    const own = 'زخرف زبرجد غضنفر صرصر قرطاس زمهرير خزعبل سفرجل زعفران بنفسج'
    await useTextsStore().add('', own.split(' ').join(' ثم '))
    useGameStore().start('chain', 1)
    const words = useGameStore().game!.setup.words
    const isOwn = (word: string) => own.split(' ').includes(word)
    expect(words.slice(0, 40).filter(isOwn).length).toBeGreaterThanOrEqual(6)
    // each once, before any comes again
    expect(new Set(words.slice(0, 60)).size).toBe(60)
  })

  it('save the score at the end, once, and know the best', async () => {
    await startAt(16)
    const game = useGameStore()
    game.start('chain', 1)
    for (let i = 0; i < 3; i++) type(wordOf(game.game as Chain))
    lose()
    game.tick(100)
    await Promise.resolve()
    expect(useLearningStore().data.scores.map(({ score }) => score)).toEqual([3])
    expect(calls.filter((call) => call === 'score')).toHaveLength(1)
    game.start('chain', 2)
    expect([game.bestBefore, game.isOver]).toEqual([3, false])
    expect([game.bestOf('chain'), game.bestOf('rain')]).toEqual([3, null])
  })

  it('keep each city of the journey when it is reached, and go on from there', async () => {
    await startAt(16)
    const game = useGameStore()
    const typeOn = (lines: number) => {
      for (let i = 0; i < lines; i++) type((game.game as Journey).line)
    }
    game.start('journey', 1)
    expect([game.isResting, game.stage]).toEqual([true, 'resting 0 0'])
    game.setOff()
    typeOn(5)
    expect([game.isResting, game.stage]).toEqual([false, 'road 0 5'])
    expect(useLearningStore().data.scores).toEqual([])
    typeOn(1)
    await Promise.resolve()
    // left on the road to the next, which was not reached
    game.setOff()
    typeOn(2)
    game.leave()
    expect(calls.filter((call) => call === 'score')).toHaveLength(1)
    game.start('journey', 2)
    expect(game.game).toMatchObject({ phase: 'resting', city: 1 })
    game.setOff()
    lose()
    typeOn(1)
    lose()
    await Promise.resolve()
    expect(game.isOver).toBe(true)
    expect(calls.filter((call) => call === 'score')).toHaveLength(1)
  })

  it('take the journey along the maqāmāt from the first day, showing the keys not learned', async () => {
    const game = useGameStore()
    game.start('journey', 1)
    expect(game.guide).toBeNull()
    game.setOff()
    expect((game.game as Journey).line).toBe('اقتعدت غارب الاغتراب وأنأتني المتربة عن الأتراب')
    const time = (game.game as Journey).time
    expect(game.guide).toMatchObject({ code: 'KeyH' })
    await startAt(26)
    expect(game.guide).toBeNull()
    game.start('journey', 1)
    game.setOff()
    expect((game.game as Journey).time).toBeLessThan(time)
    game.start('chain', 1)
    expect(game.guide).toBeNull()
  })

  it('reward a finished lesson with its keys, then lead to the next', async () => {
    const [learning, game] = [useLearningStore(), useGameStore()]
    const finished = (part: string) => learning.recordPractice(practice(learning.learnerId!, part))
    for (const part of ['1-keys', '1-keys', '2-keys', '2-keys', '2-words', '2-words']) {
      expect(game.rewardWaiting?.lesson === 2, part).toBe(false)
      await finished(part)
    }
    game.startReward(game.rewardWaiting!, 1)
    expect(game.id).toBe('chain')
    expect(new Set(game.game!.setup.words.join(''))).toEqual(new Set('بتال'))
    expect(game.learned.join('')).toBe('بتال')
    lose()
    type('ش')
    expect(game.isOver).toBe(false)
    while (!game.isOver) type('ش')
    await Promise.resolve()
    expect(game.rewardWaiting).toBeNull()
    game.again()
    expect([game.reward?.lesson, game.isOver]).toEqual([2, false])
    game.goOn()
    expect([game.id, game.reward]).toEqual([null, null])
    expect(usePracticeStore().part).toEqual({ lesson: 3, kind: 'keys' })
  })

  it('show the vowels as learned in the reward of their lesson', async () => {
    await startAt(26)
    useGameStore().startReward({ lesson: 24, kind: 'words' }, 1)
    expect(useGameStore().learned).toContain('\u064e')
  })

  it('from the panel have every key learned, and begin again when they end', async () => {
    await startAt(16)
    const game = useGameStore()
    game.startReward({ lesson: 2, kind: 'words' }, 1)
    game.start('chain', 1)
    expect(game.reward).toBeNull()
    expect(game.learned.length).toBeGreaterThan(20)
    game.goOn()
    expect(game.id).toBe('chain')
  })

  it('stand still while paused, for the keys too', async () => {
    await startAt(16)
    const game = useGameStore()
    game.start('rain', 1)
    game.tick(50)
    game.pause()
    const before = game.game as Rain
    game.tick(5000)
    type(before.drops[0]!.word[0]!)
    expect(game.game).toEqual(before)
    game.resume()
    type(before.drops[0]!.word[0]!)
    expect((game.game as Rain).target).toBe(0)
    game.press({ code: 'Backspace', shift: false, option: false })
    expect((game.game as Rain).target).toBeNull()
  })

  it('show the wrong key, until the next', async () => {
    await startAt(16)
    const game = useGameStore()
    game.start('race', 1)
    game.press({ code: 'Space', shift: false, option: false })
    expect(game.wrongCode).toBe('Space')
    type((game.game as unknown as { line: string }).line[0]!)
    expect(game.wrongCode).toBeNull()
  })
})

describe('the pace to begin from', () => {
  it("is the learner's own of late, in words", () => {
    const at = (speed: number, part = '2-words') => ({ ...practice('a').attempt, part, speed })
    expect(paceOf([], 'a')).toBe(1)
    expect(paceOf([at(99, '1-keys'), at(24)], 'a')).toBe(2)
    expect(paceOf([at(600), ...Array.from({ length: 10 }, () => at(12))], 'a')).toBe(1)
    expect(paceOf([at(1)], 'a')).toBe(0.6)
  })
})
