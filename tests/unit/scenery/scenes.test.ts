import { describe, expect, it } from 'vitest'
import { seededRandom } from '@/domain/drills/random'
import { CHAIN } from '@/domain/games/chain'
import { CITIES } from '@/domain/games/cities'
import type { GameBase, GameSetup } from '@/domain/games/game'
import { JOURNEY, setOff } from '@/domain/games/journey'
import { MEMORY } from '@/domain/games/memory'
import { RACE } from '@/domain/games/race'
import { RAIN } from '@/domain/games/rain'
import { smoothNoise } from '@/scenery/noise'
import { towards } from '@/scenery/scene'
import { SCENES } from '@/scenery/scenes'
import { fakeBrush, withFakeCanvas } from '../../helpers/fake-brush'

const setup: GameSetup = {
  words: ['باب', 'تين', 'سلام'],
  line: () => 'باب تين',
  pace: 2,
  random: seededRandom(5),
  road: () => [{ typed: 'باب تين', unknown: 0 }],
}
const SIZE = { width: 300, height: 200 }

withFakeCanvas()

const games = {
  rain: { ...RAIN.start(setup) },
  chain: { ...CHAIN.start(setup), links: 23 },
  memory: { ...MEMORY.start(setup), remembered: 5 },
  race: { ...RACE.start(setup), typed: 4, won: 1 },
  journey: { ...setOff(JOURNEY.start(setup)), typed: 4 },
}

describe('the scenes', () => {
  it.each(Object.entries(games))('are painted whole, whatever happens: %s', (id, game) => {
    const scene = SCENES[id as keyof typeof SCENES]()
    scene.fit(SIZE, 1)
    const later: GameBase[] = [
      game,
      { ...game, lives: 2 },
      Object.assign({ ...game }, { lives: 0, links: 0 }),
    ]
    for (const now of later) {
      for (let ms = 0; ms < 4000; ms += 50) scene.move(50, now)
      const { brush, made } = fakeBrush()
      scene.show(brush)
      expect(made.filter(({ name }) => name === 'drawImage').length).toBeGreaterThan(0)
      const names = made.map(({ name }) => name)
      expect(names.filter((name) => name === 'save')).toHaveLength(
        names.filter((name) => name === 'restore').length,
      )
    }
  })

  it('show every city of the journey, small from far away and large when it is reached', () => {
    for (const city of CITIES.keys()) {
      const scene = SCENES.journey()
      scene.fit(SIZE, 1)
      /** The city is the only thing whose size changes. */
      const heights = () => {
        const { brush, made } = fakeBrush()
        scene.show(brush)
        const sizes = made.filter(({ name }) => name === 'drawImage').map(({ args }) => args[4])
        return Math.min(...(sizes as number[]))
      }
      const rest = JOURNEY.start({ ...setup, from: Math.max(city - 1, 0) })
      const arrived = Object.assign({ ...rest }, { city })
      scene.move(50, setOff(rest))
      const far = heights()
      for (let ms = 0; ms < 5000; ms += 50) scene.move(50, arrived)
      expect(heights()).toBeGreaterThan(far * 3)
    }
  })

  it('hang the chain over the gorge link by link, and let it fall when it breaks', () => {
    const scene = SCENES.chain()
    scene.fit(SIZE, 1)
    const links = () => {
      const { brush, made } = fakeBrush()
      scene.show(brush)
      return made.filter(({ name }) => name === 'roundRect').length
    }
    scene.move(20, games.chain)
    expect(links()).toBe(23)
    scene.move(20, Object.assign({ ...games.chain }, { links: 0 }))
    expect(links()).toBe(23)
    for (let i = 0; i < 100; i++) scene.move(50, Object.assign({ ...games.chain }, { links: 0 }))
    expect(links()).toBe(0)
  })

  it('never flash more than twice in a second, even when words land one after another', () => {
    const scene = SCENES.rain()
    scene.fit(SIZE, 1)
    const flashes: number[] = []
    let wasBright = false
    for (let ms = 0; ms < 12_000; ms += 50) {
      const lives = 3 - (Math.floor(ms / 200) % 4)
      scene.move(50, { ...games.rain, lives })
      const { brush, made } = fakeBrush()
      scene.show(brush)
      const isBright = made.some(
        ({ name, args }) => name === 'fillStyle' && String(args[0]).startsWith('rgb(214 230 240'),
      )
      if (isBright && !wasBright) flashes.push(ms)
      wasBright = isBright
    }
    expect(flashes.length).toBeGreaterThan(5)
    const gaps = flashes.slice(1).map((at, index) => at - flashes[index]!)
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(500)
  })
})

describe('their lines', () => {
  it('meet themselves at the ends, so that a landscape can go on for ever', () => {
    const noise = smoothNoise(3, 5)
    expect(noise(0.99999)).toBeCloseTo(noise(0), 2)
    expect(noise(-0.25)).toBeCloseTo(noise(0.75))
    const values = Array.from({ length: 200 }, (_, index) => noise(index / 200))
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...values)).toBeLessThanOrEqual(1)
  })

  it('move as far on slow screens as on fast ones', () => {
    const once = towards(0, 10, 100, 300)
    expect(towards(towards(0, 10, 50, 300), 10, 50, 300)).toBeCloseTo(once)
  })
})
