/**
 * How often to show the background. The glass over it is drawn again each time, which a computer
 * without a good graphics card feels: there it is shown less often, so that typing never waits.
 */

/** Milliseconds from one picture to the next. */
const LIVELY = 1000 / 30
const QUIET = 1000 / 20
/** The background takes at most a third of the time. */
const SHARE = 3
/** A picture on the screen takes this long anyway. */
const NOTHING = 1000 / 58

export class Pace {
  private last = 0
  private shown = 0
  private cost = 0

  /** @param now the time of this frame. @returns the time since the last picture, or null to wait. */
  next(now: number, isLively: boolean): number | null {
    const gap = now - this.last
    // the frame after a picture is late by what the picture cost
    if (this.last && this.last === this.shown && gap < 1000) this.cost += (gap - this.cost) * 0.2
    this.last = now
    const least = isLively ? LIVELY : QUIET
    const every = this.cost > NOTHING * 1.5 ? Math.max(least, this.cost * SHARE) : least
    const since = now - this.shown
    if (since < every - 4) return null
    this.shown = now
    return since
  }
}
