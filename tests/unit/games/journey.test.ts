import { describe, expect, it } from 'vitest'
import { MAP_SIZE, onMap, RIVER_PATH, SEA_PATH } from '@/content/journey-map'
import { seededRandom } from '@/domain/drills/random'
import { CITIES, LAST_CITY } from '@/domain/games/cities'
import { isOver, type GameSetup } from '@/domain/games/game'
import { JOURNEY, LINES_TO_A_CITY, setOff, wayGone, type Journey } from '@/domain/games/journey'
import { cityReached } from '@/domain/learners/games'
import { ar } from '@/strings/ar'
import { en } from '@/strings/en'

const setup = (changes: Partial<GameSetup> = {}): GameSetup => ({
  words: ['باب'],
  line: (count) => Array.from({ length: count }, () => 'باب').join(' '),
  pace: 2,
  random: seededRandom(5),
  ...changes,
})
const type = (journey: Journey, text: string) => [...text].reduce(JOURNEY.press, journey)
const typeLine = (journey: Journey) => type(journey, journey.line)
const toNextCity = (journey: Journey) => {
  let going = setOff(journey)
  for (let line = 0; line < LINES_TO_A_CITY; line++) going = typeLine(going)
  return going
}

describe('the journey', () => {
  it('rests in a city, where time stands still and keys mean nothing, until one sets off', () => {
    const start = JOURNEY.start(setup())
    expect(start).toMatchObject({ phase: 'resting', city: 0, lives: 3 })
    expect(JOURNEY.tick(type(start, 'باب'), 60_000)).toEqual(start)
    expect(setOff(start)).toMatchObject({ phase: 'road', line: 'باب باب باب باب', hasBegun: false })
  })

  it('reaches the next city after its lines, each a part of the way', () => {
    let going = setOff(JOURNEY.start(setup()))
    const ways = [wayGone(going)]
    for (let line = 0; line < LINES_TO_A_CITY; line++) {
      going = typeLine(going)
      ways.push(wayGone(going))
    }
    expect(ways).toEqual([0, 0.25, 0.5, 0.75, 1])
    expect(going).toMatchObject({ phase: 'resting', city: 1, score: 1 })
    expect(isOver(going)).toBe(false)
  })

  it('has water for a line, from the first key on; without it a life is lost, not the place', () => {
    const start = setOff(JOURNEY.start(setup()))
    expect(JOURNEY.tick(start, 60_000).lives).toBe(3)
    const going = type(start, 'با')
    const thirsty = JOURNEY.tick(going, going.time)
    expect(thirsty).toMatchObject({ lives: 2, typed: 2, left: going.time })
    const slipped = type(going, 'س')
    expect(slipped).toMatchObject({ slips: 1, typed: 2, lives: 3 })
    expect(slipped.left).toBeLessThan(going.left)
    const third = JOURNEY.tick(JOURNEY.tick(thirsty, going.time), going.time)
    expect([third.lives, isOver(third), third.score]).toEqual([0, true, 0])
  })

  it('gives back a life in each city, and never more than three', () => {
    const tired = { ...JOURNEY.start(setup()), lives: 1 }
    expect(toNextCity(tired).lives).toBe(2)
    expect(toNextCity(JOURNEY.start(setup())).lives).toBe(3)
  })

  it('goes on from the city it is given, with longer lines, and ends in the last', () => {
    const late = JOURNEY.start(setup({ from: LAST_CITY - 1 }))
    expect(late).toMatchObject({ city: LAST_CITY - 1, score: LAST_CITY - 1 })
    expect(setOff(late).line.split(' ').length).toBeGreaterThan(4)
    const end = toNextCity(late)
    expect(end).toMatchObject({ city: LAST_CITY, isDone: true, phase: 'resting' })
    expect(isOver(end)).toBe(true)
    expect(setOff(end)).toEqual(end)
  })

  it('can be finished at one’s usual pace, and not at a third of it', () => {
    const play = (pace: number) => {
      let going = JOURNEY.start(setup())
      while (!isOver(going)) {
        if (going.phase === 'resting') going = setOff(going)
        going = JOURNEY.tick(going, 1000 / pace)
        going = JOURNEY.press(going, going.line[going.typed]!)
      }
      return going
    }
    expect(play(2).isDone).toBe(true)
    expect(play(0.6).lives).toBe(0)
  })

  it('is taken up again from the last city, and anew after the whole of it', () => {
    const at = '2026-12-25T11:00:00.000Z'
    const score = (score: number, learnerId = 'a', game = 'journey' as const) => ({
      ...{ learnerId, game, score, at },
    })
    expect(cityReached([], 'a')).toBe(0)
    expect(cityReached([score(1), score(2), score(5, 'b')], 'a')).toBe(2)
    expect(cityReached([score(LAST_CITY)], 'a')).toBe(0)
    expect(cityReached([score(LAST_CITY), score(1)], 'a')).toBe(1)
  })
})

describe('the map', () => {
  it('has a place and names for every city', () => {
    for (const [index, { id, east, north }] of CITIES.entries()) {
      const { x, y } = onMap(east, north)
      expect(x > 20 && x < MAP_SIZE.width - 20 && y > 20 && y < MAP_SIZE.height - 20, id).toBe(true)
      for (const { games, journey } of [ar, en]) {
        expect(games.score.journey(index), id).toBeTruthy()
        expect(journey.about(index), id).toBeTruthy()
      }
    }
    expect(SEA_PATH + RIVER_PATH).not.toContain('NaN')
  })
})
