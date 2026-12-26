import { describe, expect, it } from 'vitest'
import { AS_IT_COMES, WORDS_TOGETHER, type GameTuning } from '../../../shared/game-tuning'
import { glassOf } from '@/domain/card-glass'
import { seededRandom } from '@/domain/drills/random'
import { CHAIN, wordOf, wordsAhead } from '@/domain/games/chain'
import { isOver, LIVES, type GameBase, type GameRules, type GameSetup } from '@/domain/games/game'
import { JOURNEY, setOff } from '@/domain/games/journey'
import { MEMORY } from '@/domain/games/memory'
import { otherSpeed, RACE } from '@/domain/games/race'
import { LANES, RAIN, type Rain } from '@/domain/games/rain'

const WORDS = 'باب تين سلام نور كتاب مسجد علم قلم هدى شمس دار زيت'.split(' ')
const setup = (tuning: Partial<GameTuning> = {}): GameSetup => {
  let lines = 0
  return {
    words: WORDS,
    line: (count) => Array.from({ length: count }, () => WORDS[lines++ % WORDS.length]).join(' '),
    pace: 2,
    random: seededRandom(5),
    road: () => [{ typed: 'باب', unknown: 0 }],
    tuning: { ...AS_IT_COMES, ...tuning },
  }
}
const type = <G extends GameBase>(rules: GameRules<G>, game: G, text: string): G =>
  [...text].reduce(rules.press, game)

/** Rain watched for a while with nothing typed, or with every word typed at once; no life is lost. */
function watchRain(tuning: Partial<GameTuning>, seconds: number, isTyped = false) {
  let game = RAIN.start(setup(tuning))
  let most = 0
  const came: number[] = []
  for (let ms = 0; ms < seconds * 1000; ms += 20) {
    const { fallen } = game
    game = { ...RAIN.tick(game, 20), lives: LIVES }
    if (game.fallen > fallen) came.push(ms)
    most = Math.max(most, game.drops.length)
    if (isTyped && game.drops.length) game = type(RAIN, game, game.drops[0]!.word)
  }
  return { game, most, waits: came.slice(1).map((ms, index) => (ms - came[index]!) / 1000) }
}

describe('the speed', () => {
  it('quickens each game, or slows it', () => {
    const [slow, usual, fast] = [50, 100, 200].map((speed) => {
      const chosen = () => setup({ speed })
      return {
        rain: RAIN.tick(RAIN.start(chosen()), 20).drops[0]!.fall,
        chain: CHAIN.start(chosen()).time,
        memory: MEMORY.start(chosen()).time,
        race: 1 / otherSpeed(RACE.start(chosen())),
        journey: setOff(JOURNEY.start(chosen())).time,
      }
    })
    for (const game of ['rain', 'chain', 'memory', 'race', 'journey'] as const) {
      expect(slow![game], game).toBeCloseTo(usual![game] * 2)
      expect(fast![game], game).toBeCloseTo(usual![game] / 2)
    }
  })
})

describe('the words of rain', () => {
  it.each(WORDS_TOGETHER.rain!)(
    'are never more together than %i, and as many when let fall',
    (words) => {
      expect(watchRain({ words }, 60).most).toBe(words)
    },
  )

  it('come as often as was chosen, however fast they are typed', () => {
    for (const isTyped of [false, true]) {
      const { waits } = watchRain({ gap: 3 }, 40, isTyped)
      expect(waits.length).toBeGreaterThan(8)
      for (const wait of waits) expect(wait).toBeCloseTo(3, 1)
    }
  })

  it('wait the time chosen after one is typed, when they come one by one', () => {
    const { waits } = watchRain({ words: 1, gap: 2 }, 30, true)
    for (const wait of waits) expect(wait).toBeCloseTo(2, 1)
  })

  it('wait it whole, also after a word that took longer to type', () => {
    let game = RAIN.tick(RAIN.start(setup({ words: 1, gap: 2 })), 20)
    game = RAIN.tick(game, 5000)
    game = type(RAIN, game, game.drops[0]!.word)
    game = RAIN.tick(game, 1900)
    expect(game.drops).toHaveLength(0)
    expect(RAIN.tick(game, 100).drops).toHaveLength(1)
  })

  it('have a lane each, however often they come', () => {
    let game: Rain = RAIN.start(setup({ gap: 0.5, speed: 50 }))
    for (let ms = 0; ms < 60_000; ms += 20) {
      game = { ...RAIN.tick(game, 20), lives: LIVES }
      expect(game.drops.length).toBeLessThanOrEqual(LANES)
      expect(new Set(game.drops.map(({ lane }) => lane)).size).toBe(game.drops.length)
    }
  })
})

describe('the words of the other games', () => {
  it('the chain: as many are shown, and the time begins after the rest', () => {
    expect(wordsAhead(CHAIN.start(setup()))).toEqual(['تين'])
    expect(wordsAhead(CHAIN.start(setup({ words: 1 })))).toEqual([])
    const game = type(CHAIN, CHAIN.start(setup({ words: 4, gap: 2 })), 'باب')
    expect(wordsAhead(game)).toEqual(['سلام', 'نور', 'كتاب'])
    expect(CHAIN.tick(CHAIN.tick(game, 1000), 1000).left).toBe(game.time)
    expect(CHAIN.tick(CHAIN.tick(game, 2000), 1000).left).toBe(game.time - 1000)
    // one who doesn't want the rest types on
    expect(CHAIN.tick(type(CHAIN, game, 'ت'), 500).left).toBe(game.time - 500)
  })

  it('memory: every line has as many, and the next comes after the rest', () => {
    let game = MEMORY.start(setup({ words: 4, gap: 3 }))
    for (let line = 0; line < 4; line++) {
      expect(game.line.split(' ')).toHaveLength(4)
      game = type(MEMORY, game, game.line)
      expect(game).toMatchObject({ phase: 'done', score: 4 * (line + 1) })
      expect(MEMORY.press(game, 'ب')).toBe(game)
      expect(MEMORY.tick(game, 2900).phase).toBe('done')
      game = MEMORY.tick(game, 3000)
      expect(game.phase).toBe('seen')
    }
  })

  it('the race: a line of as many, and a rest as long', () => {
    const game = RACE.start(setup({ words: 4, gap: 5 }))
    expect(game.line.split(' ')).toHaveLength(4)
    const won = type(RACE, game, game.line)
    expect(RACE.tick(won, 4900).phase).toBe('won')
    expect(RACE.tick(won, 5000).phase).toBe('waiting')
  })
})

describe('every game still comes to its end', () => {
  /** One who never slips, a key every 300 milliseconds. */
  function end<G extends GameBase>(
    rules: GameRules<G>,
    tuning: Partial<GameTuning>,
    wanted: (game: G) => string,
  ) {
    let game = rules.start(setup(tuning))
    let minutes = 0
    while (!isOver(game) && minutes < 240) {
      for (let ms = 0; ms < 300; ms += 50) game = rules.tick(game, 50)
      minutes += 0.3 / 60
      const key = wanted(game)
      if (key) game = rules.press(game, key)
    }
    return isOver(game)
  }
  const easiest = { speed: 50, gap: 5 }

  it('even the easiest that can be chosen', () => {
    const nextInRain = ({ drops, target }: Rain) => {
      const drop = drops.find(({ id }) => id === target) ?? drops[0]
      return drop ? drop.word[drop.typed]! : ''
    }
    expect(end(RAIN, { ...easiest, words: 1 }, nextInRain)).toBe(true)
    expect(end(CHAIN, { speed: 50 }, (game) => wordOf(game)[game.typed]!)).toBe(true)
    expect(end(RACE, { ...easiest, words: 4 }, (game) => game.line[game.typed] ?? '')).toBe(true)
  })

  it('and lines of one length are shown for less and less time', () => {
    let game = MEMORY.start(setup({ words: 2 }))
    const { time } = game
    for (let line = 0; line < 60; line++) game = type(MEMORY, game, game.line)
    expect(game.time).toBeLessThan(time * 0.4)
  })
})

describe('the glass of the cards', () => {
  it('is as it comes in the middle, solid at one end and clear at the other', () => {
    expect(glassOf(50)).toEqual({ solid: 0, keep: 100, frost: 1 })
    expect(glassOf(0)).toEqual({ solid: 100, keep: 100, frost: 1 })
    const clear = glassOf(100)
    expect(clear.solid).toBe(0)
    expect(clear.keep).toBeCloseTo(8)
    expect(clear.frost).toBeLessThan(0.1)
  })
})
