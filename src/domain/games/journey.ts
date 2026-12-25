/**
 * The journey: a road from city to city, as in al-Ḥarīrī's maqāmāt. Every line typed is a part of the
 * way, from the maqāmah of the city ahead, and is to be typed while the water lasts. It goes on from the last city reached, today or another day.
 */
import { LAST_CITY } from './cities'
import { harder, isNext, isOver, LIVES, newGame, type GameBase, type GameRules } from './game'

export interface Journey extends GameBase {
  /** In a city, or on the road to the next. */
  phase: 'resting' | 'road'
  /** The last city reached: its place in `CITIES`. It is the score too. */
  city: number
  /** Lines typed since that city. */
  lines: number
  line: string
  /** Its place among the lines of the maqāmah; null where other words stand in for it. */
  saying: number | null
  typed: number
  /** How long the water lasts, and what is left of it, in milliseconds. It runs from the first key on. */
  time: number
  left: number
  hasBegun: boolean
}

export const LINES_TO_A_CITY = 6
const FIRST_WORDS = 4
const MOST_WORDS = 7
/** A longer line every so many cities. */
const CITIES_A_LENGTH = 3
/** Time to read the line, counted as characters. */
const TO_READ = 6
/** Each slip spills this much of the water. */
const SPILT = 0.05

/** How much of the road to the next city is behind, from 0 to 1. */
export const wayGone = ({ phase, lines, typed, line }: Journey): number =>
  phase === 'resting' ? 1 : (lines + typed / Math.max(line.length, 1)) / LINES_TO_A_CITY

function withLine(journey: Journey): Journey {
  const { setup, city, lines } = journey
  const said = setup.road?.(city)[lines]
  const words = FIRST_WORDS + Math.floor(city / CITIES_A_LENGTH)
  const line = said?.typed ?? setup.line(Math.min(words, MOST_WORDS))
  const time = ((line.length + TO_READ) / harder(setup.pace, 0.55, 1.06, city)) * 1000
  return { ...journey, line, saying: said?.index ?? null, typed: 0, time, left: time }
}

/** Leaves the city for the next. */
export const setOff = (journey: Journey): Journey =>
  journey.phase === 'resting' && !isOver(journey)
    ? withLine({ ...journey, phase: 'road', lines: 0, hasBegun: false })
    : journey

/** A city gives back a life, and is where the next journey begins. */
function arrived(journey: Journey): Journey {
  const city = journey.city + 1
  return {
    ...journey,
    ...{ phase: 'resting', city, score: city, lines: 0, line: '', saying: null, typed: 0 },
    lives: Math.min(journey.lives + 1, LIVES),
    isDone: city === LAST_CITY,
  }
}

/** Without water a life is lost; one goes on from the same place with a full skin. */
const thirsty = (journey: Journey): Journey => ({
  ...journey,
  lives: journey.lives - 1,
  left: journey.time,
})

function press(journey: Journey, character: string): Journey {
  if (journey.phase === 'resting') return journey
  const going: Journey = { ...journey, hasBegun: true }
  if (!isNext(journey.line, journey.typed, character)) {
    const left = journey.left - journey.time * SPILT
    const spilt: Journey = { ...going, slips: journey.slips + 1, left }
    return left > 0 ? spilt : thirsty(spilt)
  }
  const typed = journey.typed + 1
  if (typed < journey.line.length) return { ...going, typed }
  const lines = journey.lines + 1
  return lines < LINES_TO_A_CITY ? withLine({ ...going, lines }) : arrived(going)
}

export const JOURNEY: GameRules<Journey> = {
  start: (setup) => {
    const city = setup.from ?? 0
    return {
      ...newGame(setup),
      ...{ phase: 'resting', city, score: city, lines: 0, line: '', saying: null, typed: 0 },
      ...{ time: 0, left: 0, hasBegun: false },
    }
  },
  tick(journey, ms) {
    if (journey.phase === 'resting' || !journey.hasBegun || isOver(journey)) return journey
    const left = journey.left - ms
    return left > 0 ? { ...journey, left } : thirsty(journey)
  },
  press,
}
