/** What the app knows about a keyboard layout. */

import type { LayoutId } from '../../../shared/learning'

export type { LayoutId }

export type Hand = 'left' | 'right'
export type Finger = 'little' | 'ring' | 'middle' | 'index' | 'thumb'
export type RowName = 'number' | 'top' | 'home' | 'bottom' | 'space'

/** A key as a thing under a finger, whatever is written on it. */
export interface KeyPlace {
  /** The browser's name for the physical key (`KeyboardEvent.code`), the same in every language. */
  code: string
  row: RowName
  hand: Hand
  finger: Finger
}

/** What a key types: alone, with Shift, and (on the Mac) with Option. */
export interface KeyCharacters {
  base: string
  shift?: string
  option?: string
}

export interface KeyboardLayout {
  id: LayoutId
  characters: Readonly<Record<string, KeyCharacters>>
}

/** One press: the physical key, and what was held with it. */
export interface KeyPress {
  code: string
  shift: boolean
  option: boolean
}
