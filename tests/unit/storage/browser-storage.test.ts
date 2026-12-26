import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nothingSaved } from '../../../shared/learning'
import { BrowserStorage, STORAGE_KEY, UNREADABLE_KEY } from '@/storage/browser-storage'
import { learner, ownText, practice, score } from '../../helpers/learning'

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('the browser storage', () => {
  it('gives back what was saved', async () => {
    const storage = new BrowserStorage()
    expect(await storage.load()).toEqual(nothingSaved())
    await storage.saveLearner(learner('a'))
    await storage.saveText(ownText('1', 'a'))
    await storage.saveScore(score('a', 5))
    await storage.saveText(ownText('2', 'a'))
    await storage.removeText('2')
    await storage.savePractice(practice('a'))
    expect(await storage.saveLastLearner('a')).toBe(true)
    expect(await new BrowserStorage().load()).toEqual({
      learners: [learner('a')],
      attempts: [practice('a').attempt],
      keyDays: practice('a').keys,
      texts: [ownText('1', 'a')],
      scores: [score('a', 5)],
      lastLearnerId: 'a',
    })
    await storage.removeLearner('a')
    expect(await storage.load()).toEqual(nothingSaved())
  })

  it('keeps an unreadable text aside', async () => {
    localStorage.setItem(STORAGE_KEY, '{"learners": [')
    expect(await new BrowserStorage().load()).toEqual(nothingSaved())
    expect(localStorage.getItem(UNREADABLE_KEY)).toBe('{"learners": [')
  })

  it('leaves out what makes no sense, and keeps the rest', async () => {
    const good = { ...practice('a').attempt }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        learners: [learner('a'), { id: 'b' }, null],
        attempts: [good, { ...good, speed: 'fast' }, { ...good, learnerId: 'gone' }],
        keyDays: 'none',
        texts: [ownText('1', 'a'), ownText('2', 'gone'), { ...ownText('3', 'a'), place: 'far' }],
        scores: [score('a', 5), score('gone', 5), { ...score('a', 5), game: 'chess' }],
        lastLearnerId: 'gone',
      }),
    )
    expect(await new BrowserStorage().load()).toEqual({
      learners: [learner('a')],
      attempts: [good],
      keyDays: [],
      texts: [ownText('1', 'a')],
      scores: [score('a', 5)],
      lastLearnerId: null,
    })
  })

  it('gives learners from before the choice was there the keyboard as it comes', async () => {
    const { keyboard, ...before } = learner('a')
    const odd = { ...learner('b'), keyboard: { hands: false, faintness: 400, latin: 'yes' } }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners: [before, odd] }))
    const { learners } = await new BrowserStorage().load()
    expect(learners.map((one) => one.keyboard)).toEqual([
      keyboard,
      { hands: false, faintness: 0, latin: true },
    ])
  })

  it('gives the usual fonts where none, or an unknown one, was saved', async () => {
    const { fonts, ...before } = learner('a')
    const odd = { ...learner('b'), fonts: { texts: 'papyrus', interface: 'cairo' } }
    const own = { ...learner('c'), fonts: { texts: 'ruwudu', interface: 'alkalami' } }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners: [before, odd, own] }))
    const { learners } = await new BrowserStorage().load()
    expect(learners.map((one) => one.fonts)).toEqual([fonts, fonts, own.fonts])
  })

  it('knows every keyboard, and leaves out a learner with one it does not know', async () => {
    const learners = ['mac', 'mac-apple', 'windows', 'toString'].map((layout, i) => ({
      ...learner(`l${i}`),
      layout,
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners }))
    const saved = await new BrowserStorage().load()
    expect(saved.learners.map((one) => one.layout)).toEqual(['mac', 'mac-apple', 'windows'])
  })

  it('starts from the first lesson where no other makes sense', async () => {
    const { startsAt, ...before } = learner('l0')
    const others = [16, 900, 0, 'ten', 2.5].map((at, i) => ({
      ...learner(`l${i + 1}`),
      startsAt: at,
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners: [before, ...others] }))
    const { learners } = await new BrowserStorage().load()
    expect(learners.map((one) => one.startsAt)).toEqual([startsAt, 16, 36, 1, 1, 1])
  })

  it('gives the stars where no other background, or an unknown one, was saved', async () => {
    const { background, ...before } = learner('l0')
    const others = ['night', 'space'].map((id, i) => ({ ...learner(`l${i + 1}`), background: id }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners: [before, ...others] }))
    const { learners } = await new BrowserStorage().load()
    expect(learners.map((one) => one.background)).toEqual([background, 'night', 'stars'])
  })

  it('keeps each choice it knows, and gives the usual one for the others', async () => {
    const { choices, ...before } = learner('l0')
    const odd = { theme: 'night', textSize: 'huge', marks: 7, more: true }
    const learners = [before, { ...learner('l1'), choices: odd }, { ...learner('l2'), choices: 5 }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners }))
    const saved = await new BrowserStorage().load()
    expect(saved.learners.map((one) => one.choices)).toEqual([
      choices,
      { ...choices, theme: 'night' },
      choices,
    ])
  })

  it('keeps how each game goes, as far as it is a choice that is offered', async () => {
    const { games, ...before } = learner('l0')
    const own = { speed: 70, words: 3, gap: 2 }
    const odd = { rain: own, chain: { speed: 900, words: 40, gap: 'x' }, race: 5, journey: own }
    const learners = [before, { ...learner('l1'), games: odd }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners }))
    const saved = await new BrowserStorage().load()
    expect(saved.learners.map((one) => one.games)).toEqual([
      games,
      // the journey has a speed alone
      { ...games, rain: own, journey: { speed: 70, words: null, gap: null } },
    ])
  })

  it('gives the usual sounds where none, or an unknown one, was saved', async () => {
    const { sounds, ...before } = learner('a')
    const strange = { keys: 'bang', keysVolume: 900, music: 'yes', musicVolume: -1 }
    const own = { keys: 'none', keysVolume: 0, music: false, musicVolume: 100 }
    const others = [strange, own].map((heard, i) => ({ ...learner(`b${i}`), sounds: heard }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ learners: [before, ...others] }))
    const { learners } = await new BrowserStorage().load()
    expect(learners.map((one) => one.sounds)).toEqual([sounds, sounds, own])
  })

  it('answers false when the browser refuses', async () => {
    const full = () => {
      throw new Error('full')
    }
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: full })
    expect(await new BrowserStorage().saveLearner(learner('a'))).toBe(false)
  })
})
