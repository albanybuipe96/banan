/** What is behind the app, to the page that shows it: it lives by itself, and answers the typing. */
import type { Brush, Size } from './paint'

export interface Backdrop {
  /** Paints what it needs for a window of this size. */
  fit(size: Size, sharpness: number): void
  /** Lets time pass, in milliseconds. */
  move(ms: number): void
  show(brush: Brush): void
  /** So many characters were typed. */
  travel(characters: number): void
  /** A line was finished. */
  shine(): void
  /** A mistake was made. */
  shade(): void
  /** Whether something moves quickly now, and needs showing more often. */
  readonly isLively: boolean
}
