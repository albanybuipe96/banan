/**
 * The two hands over the keyboard: which finger each uses now, and the picture that shows it. Every
 * key has its own picture of the hand that types it, rendered by `tools/hands` (docs/HANDS.md).
 */
import { placeOf } from '../layouts/key-places'
import type { Finger, Hand, KeyPress } from '../layouts/types'

export interface HandPose {
  hand: Hand
  /** The key it presses or holds (`KeyboardEvent.code`), or `rest` when it lies on its own row. */
  at: string
  /** The finger that does it. */
  finger: Finger | null
}

export const HANDS: readonly Hand[] = ['left', 'right']

/** What a picture covers of the keyboard, in key widths from its top left corner. */
export const PICTURE = { width: 9, height: 7.6, top: -0.6, left: { left: -1, right: 5.5 } } as const

export const pictureName = ({ hand, at }: HandPose): string => `${hand}-${at}`

/** How solid the hands are as they come, and at their faintest: still just to be seen. */
const OPACITY = { most: 0.26, least: 0.07 }

/**
 * The hands' opacity for a learner's `faintness` (0 to 100). Each step takes the same share of what
 * is left, since the eye sees shares: even steps would seem to do nothing until the last ones.
 */
export const handsOpacity = (faintness: number): number =>
  OPACITY.most * (OPACITY.least / OPACITY.most) ** (faintness / 100)

/** Shift is held by the little finger of the hand that doesn't type the letter. */
export function handsFor(press: KeyPress | null): HandPose[] {
  const place = press && placeOf(press.code)
  return HANDS.map((hand) => {
    if (place && place.hand === hand) return { hand, at: place.code, finger: place.finger }
    if (place && press.shift) {
      return { hand, at: hand === 'left' ? 'ShiftLeft' : 'ShiftRight', finger: 'little' }
    }
    return { hand, at: 'rest', finger: null }
  })
}
