/** The race: a line against one's own pace, which quickens with every race won. */
import { CHARACTERS_IN_A_WORD } from '../typing/results'
import {
  gapOr,
  harder,
  isNext,
  isOver,
  newGame,
  tuningOf,
  type GameBase,
  type GameRules,
} from './game'

export type RacePhase = 'waiting' | 'running' | 'won' | 'lost'

export interface Race extends GameBase {
  phase: RacePhase
  line: string
  typed: number
  /** Where the other is, in characters. */
  other: number
  won: number
  /** After a race, milliseconds until the next. */
  left: number
}

const WORDS_IN_A_RACE = 6
const BETWEEN_RACES = 1500

/** The other's pace, in characters a second. */
export const otherPace = ({ setup, won }: Race): number => harder(setup, 0.8, 1.06, won)
/** The same in words a minute. */
export const otherSpeed = (race: Race): number => (otherPace(race) * 60) / CHARACTERS_IN_A_WORD

const nextRace = (race: Race): Race => ({
  ...race,
  phase: 'waiting',
  line: race.setup.line(tuningOf(race.setup).words ?? WORDS_IN_A_RACE),
  typed: 0,
  other: 0,
})

function tick(race: Race, ms: number): Race {
  if (isOver(race) || race.phase === 'waiting') return race
  if (race.phase !== 'running') {
    const left = race.left - ms
    return left > 0 ? { ...race, left } : nextRace(race)
  }
  const other = race.other + (otherPace(race) * ms) / 1000
  if (other < race.line.length) return { ...race, other }
  return {
    ...race,
    other: race.line.length,
    phase: 'lost',
    lives: race.lives - 1,
    left: gapOr(race.setup, BETWEEN_RACES),
  }
}

function press(race: Race, character: string): Race {
  if (race.phase === 'won' || race.phase === 'lost') return race
  // both set off at the first key
  const running: Race = { ...race, phase: 'running' }
  if (!isNext(race.line, race.typed, character)) return { ...running, slips: race.slips + 1 }
  const typed = race.typed + 1
  if (typed < race.line.length) return { ...running, typed }
  return {
    ...running,
    typed,
    phase: 'won',
    // the speed that was beaten
    score: Math.max(race.score, Math.floor(otherSpeed(race))),
    won: race.won + 1,
    left: gapOr(race.setup, BETWEEN_RACES),
  }
}

export const RACE: GameRules<Race> = {
  start: (setup) =>
    nextRace({
      ...newGame(setup),
      ...{ phase: 'waiting', line: '', typed: 0, other: 0, won: 0, left: 0 },
    }),
  tick,
  press,
}
