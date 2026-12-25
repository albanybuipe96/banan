import { describe, expect, it } from 'vitest'
import { seededRandom } from '@/domain/drills/random'
import { CHAIN, wordOf } from '@/domain/games/chain'
import { isOver, LIVES, type GameBase, type GameRules, type GameSetup } from '@/domain/games/game'
import { MEMORY } from '@/domain/games/memory'
import { otherSpeed, RACE } from '@/domain/games/race'
import { LANES, letGo, RAIN, type Rain } from '@/domain/games/rain'

const WORDS = ['باب', 'تين', 'سلام', 'نور', 'كتاب', 'مسجد', 'علم', 'قلم', 'هدى', 'شمس']
const setup = (changes: Partial<GameSetup> = {}): GameSetup => {
  let lines = 0
  return {
    words: WORDS,
    line: (count) => Array.from({ length: count }, () => WORDS[lines++ % WORDS.length]).join(' '),
    pace: 2,
    random: seededRandom(5),
    ...changes,
  }
}
const type = <G extends GameBase>(rules: GameRules<G>, game: G, text: string): G =>
  [...text].reduce(rules.press, game)

/** Plays by typing what `wanted` says, a key every so many milliseconds, until it is lost. */
function play<G extends GameBase>(rules: GameRules<G>, each: number, wanted: (game: G) => string) {
  let game = rules.start(setup())
  let time = 0
  while (!isOver(game) && time < 3_600_000) {
    for (let ms = 0; ms < each; ms += 20) game = rules.tick(game, 20)
    time += each
    const key = wanted(game)
    if (key) game = rules.press(game, key)
  }
  return { game, minutes: time / 60_000 }
}
const nextInRain = ({ drops, target }: Rain) => {
  const lowest = [...drops].sort((a, b) => b.height - a.height)[0]
  const drop = drops.find(({ id }) => id === target) ?? lowest
  return drop ? drop.word[drop.typed]! : ''
}

describe('rain', () => {
  const begun = () => RAIN.tick(RAIN.start(setup()), 20)

  it('is typed word by word, chosen by the first letter', () => {
    const game = begun()
    expect(game.drops.map(({ word }) => word)).toEqual(['باب'])
    const half = type(RAIN, game, 'با')
    expect(half.target).toBe(0)
    expect(type(RAIN, half, 'س')).toMatchObject({ slips: 1, target: 0 })
    expect(letGo(half)).toMatchObject({ target: null, drops: [{ typed: 0 }] })
    expect(type(RAIN, half, 'ب')).toMatchObject({ score: 1, drops: [], target: null })
  })

  it('costs a life for each word that lands, and ends with the third', () => {
    let game = begun()
    for (let ms = 0; !isOver(game); ms += 20) {
      game = RAIN.tick(game, 20)
      expect(ms).toBeLessThan(60_000)
    }
    expect(game).toMatchObject({ lives: 0, score: 0 })
  })

  it('takes the lowest of two words with one first letter', () => {
    const [low, high] = [0.8, 0.2].map((height, id) => ({
      ...{ id, word: id ? 'بيت' : 'باب', typed: 0, lane: id, height, fall: 9000 },
    }))
    expect(RAIN.press({ ...begun(), drops: [high!, low!] }, 'ب').target).toBe(0)
  })

  it('never lets two words fall over each other, and tells them apart by their first letter', () => {
    const words = 'باب بيت تين سلام سمك نور قلم قمر علم هدى شمس دار'.split(' ')
    let game = RAIN.start(setup({ words }))
    for (let i = 0; i < 40_000 && !isOver({ ...game, lives: 1 }); i += 20) {
      game = { ...RAIN.tick(game, 20), lives: LIVES }
      const lanes = game.drops.slice(-LANES).map(({ lane }) => lane)
      expect(new Set(lanes).size).toBe(lanes.length)
      const firsts = game.drops.map(({ word }) => word[0])
      expect(new Set(firsts).size).toBe(firsts.length)
    }
  })
})

describe('the chain', () => {
  it('grows with each word, and breaks at a slip', () => {
    let game = CHAIN.start(setup())
    game = type(CHAIN, game, 'بابتينسلام')
    expect(game).toMatchObject({ links: 3, score: 3, lives: LIVES })
    game = type(CHAIN, game, 'نق')
    expect(game).toMatchObject({ links: 0, score: 3, lives: LIVES - 1, typed: 0 })
    expect(wordOf(game)).toBe('كتاب')
  })

  it('waits for the first key, then gives each word its time', () => {
    const game = CHAIN.start(setup())
    expect(CHAIN.tick(game, 1e6)).toBe(game)
    const begun = CHAIN.press(game, 'ب')
    expect(CHAIN.tick(begun, begun.left + 1).lives).toBe(LIVES - 1)
    const later = type(CHAIN, game, 'باب')
    expect(later.time / 6).toBeLessThan(game.time / 6)
  })
})

describe('from memory', () => {
  it('hides the line after a moment, or at the first key', () => {
    const game = MEMORY.start(setup())
    expect([game.phase, game.line]).toEqual(['seen', 'باب تين'])
    expect(MEMORY.tick(game, game.left + 1).phase).toBe('typed')
    expect(MEMORY.press(game, 'ب')).toMatchObject({ phase: 'typed', typed: 1 })
  })

  it('forgives one wrong key, and shows the line again at the second', () => {
    let game = MEMORY.press(MEMORY.start(setup()), 'ت')
    expect(game).toMatchObject({ phase: 'typed', lives: LIVES, wrong: 1 })
    game = MEMORY.press(game, 'ت')
    expect(game).toMatchObject({ phase: 'missed', lives: LIVES - 1 })
    expect(MEMORY.press(game, 'ب')).toBe(game)
    expect(MEMORY.tick(game, game.left + 1)).toMatchObject({ phase: 'seen', typed: 0, wrong: 0 })
  })

  it('counts the words remembered, and asks for more of them', () => {
    let game = MEMORY.start(setup())
    for (let i = 0; i < 4; i++) game = type(MEMORY, game, game.line)
    expect(game.score).toBe(2 + 2 + 3 + 3)
    expect(game.line.split(' ')).toHaveLength(4)
  })
})

describe('the race', () => {
  it('sets off at the first key, and is won or lost', () => {
    const game = RACE.start(setup())
    expect(RACE.tick(game, 1e6)).toBe(game)
    const off = RACE.press(game, game.line[0]!)
    expect(RACE.tick(off, 1000).other).toBeCloseTo(1.6)
    expect(RACE.tick(off, 1e6)).toMatchObject({ phase: 'lost', lives: LIVES - 1, score: 0 })
    const won = type(RACE, game, game.line)
    expect(won).toMatchObject({ phase: 'won', lives: LIVES, score: 19 })
    const next = RACE.tick(won, 5000)
    expect(next).toMatchObject({ phase: 'waiting', typed: 0, other: 0 })
    expect(otherSpeed(next)).toBeGreaterThan(otherSpeed(game))
  })
})

describe('every game', () => {
  const played = {
    rain: play(RAIN, 500, nextInRain),
    chain: play(CHAIN, 500, (game) => wordOf(game)[game.typed]!),
    race: play(RACE, 500, (game) => game.line[game.typed] ?? ''),
  }

  it.each(Object.entries(played))(
    'lets one who types at their usual pace go on for some minutes, and no longer: %s',
    (_, { game, minutes }) => {
      expect(isOver(game)).toBe(true)
      expect(game.score).toBeGreaterThan(8)
      expect(minutes).toBeGreaterThan(1.5)
      expect(minutes).toBeLessThan(12)
    },
  )
})
