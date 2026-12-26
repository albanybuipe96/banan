/** How a learner wants each game to go. `null` leaves it to the game, which fits it to the learner. */
import type { GameId } from './learning'

export interface GameTuning {
  /** In hundredths of the game's own speed. */
  speed: number
  /** How many words come together; what that means differs from game to game. */
  words: number | null
  /** Seconds between one and the next. */
  gap: number | null
}
export type GamesTuning = Readonly<Record<GameId, GameTuning>>

export const SPEEDS = { slowest: 50, fastest: 200, step: 10 } as const
/** The journey isn't here: its lines are the book's, and follow one another. */
export const WORDS_TOGETHER: Readonly<Partial<Record<GameId, readonly number[]>>> = {
  rain: [1, 2, 3, 4, 5, 6],
  chain: [1, 2, 3, 4, 5],
  memory: [2, 3, 4, 6, 8, 10],
  race: [4, 6, 8, 10],
}
export const GAPS: readonly number[] = [0.5, 1, 2, 3, 5]

export const AS_IT_COMES: GameTuning = { speed: 100, words: null, gap: null }
export const DEFAULT_GAMES: GamesTuning = {
  rain: AS_IT_COMES,
  chain: AS_IT_COMES,
  memory: AS_IT_COMES,
  race: AS_IT_COMES,
  journey: AS_IT_COMES,
}
