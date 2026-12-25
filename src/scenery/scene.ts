/** What a scene is to the page that shows it. */
import type { GameBase } from '@/domain/games/game'
import type { Brush, Size } from './paint'

export interface Scene<Game extends GameBase = GameBase> {
  /** Paints its sheets for a window of this size. */
  fit(size: Size, sharpness: number): void
  /** Lets time pass, in milliseconds, with the game as it is now. */
  move(ms: number, game: Game): void
  show(brush: Brush): void
}

/** Goes a part of the way to where it should be, the same for slow and fast screens. */
export const towards = (now: number, goal: number, ms: number, pace: number): number =>
  goal + (now - goal) * Math.exp(-ms / pace)
