/**
 * What the games share. A game is plain data; time passing (`tick`) and a character typed (`press`)
 * each give a new one. Every game grows harder until its three lives are gone; the journey
 * can be finished too.
 */
import type { GameId } from '../../../shared/learning'
import { AS_IT_COMES, type GameTuning } from '../../../shared/game-tuning'
import { sameCharacter } from '../typing/same-character'

export type { GameId }
export const GAMES: readonly GameId[] = ['rain', 'chain', 'memory', 'race', 'journey']

export const LIVES = 3

export interface RoadLine {
  /** As it is typed: letters and spaces. */
  typed: string
  /** How many of its letters aren't learned yet. */
  unknown: number
}

export interface GameSetup {
  /** Words in the order they come, enough for any game; they get longer. */
  words: readonly string[]
  /** A stretch of a text, or as many words, that hasn't come yet. */
  line: (words: number) => string
  /** How fast the learner types, in characters a second: the games begin well under it. */
  pace: number
  random: () => number
  /** What the learner chose for this game; it may change while it is played. */
  tuning?: GameTuning
  /** The city that the journey goes on from. */
  from?: number
  /** The journey's: what is typed on the road from a city to the next. */
  road?: (city: number) => readonly RoadLine[]
}

export interface GameBase {
  setup: GameSetup
  lives: number
  score: number
  /** Wrong keys so far. */
  slips: number
  /** Come to its end, which only the journey has. */
  isDone?: boolean
}

export interface GameRules<Game extends GameBase> {
  start(setup: GameSetup): Game
  tick(game: Game, ms: number): Game
  /** @param character what a key typed, one at a time. */
  press(game: Game, character: string): Game
}

export const newGame = (setup: GameSetup): GameBase => ({ setup, lives: LIVES, score: 0, slips: 0 })

export const isOver = (game: GameBase): boolean => game.lives <= 0 || game.isDone === true

/** Whether the character is the one that a word, typed so far, asks for next. */
export const isNext = (word: string, typed: number, character: string): boolean =>
  sameCharacter(character, word[typed] ?? '')

export const tuningOf = ({ tuning }: GameSetup): GameTuning => tuning ?? AS_IT_COMES
/** What everything in the game is faster by: 1 as it comes. */
export const speedOf = (setup: GameSetup): number => tuningOf(setup).speed / 100
/** The time chosen between one and the next, in milliseconds, or else the game's own. */
export const gapOr = (setup: GameSetup, own: number): number => {
  const { gap } = tuningOf(setup)
  return gap === null ? own : gap * 1000
}

/** The pace asked for: a share of the learner's own, at the speed chosen, growing with every step. */
export const harder = (setup: GameSetup, share: number, growth: number, steps: number): number =>
  setup.pace * speedOf(setup) * share * growth ** steps
