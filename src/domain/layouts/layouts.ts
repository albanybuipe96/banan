/** Reading a press as a character, and finding the press that types a character. */
import { otherDigit } from '../arabic-digits'
import { MAC_APPLE_LAYOUT } from './mac-apple-layout'
import { MAC_PC_LAYOUT } from './mac-pc-layout'
import type { KeyboardLayout, KeyPress, LayoutId } from './types'
import { WINDOWS_LAYOUT } from './windows-layout'

export const LAYOUTS: Readonly<Record<LayoutId, KeyboardLayout>> = {
  mac: MAC_PC_LAYOUT,
  'mac-apple': MAC_APPLE_LAYOUT,
  windows: WINDOWS_LAYOUT,
}

export const isLayout = (value: unknown): value is LayoutId =>
  typeof value === 'string' && Object.hasOwn(LAYOUTS, value)

/** The layout people on this system most likely have (`navigator.platform` or Node's name). */
export const suggestLayout = (platform: string): LayoutId =>
  /mac|darwin|iphone|ipad/i.test(platform) ? 'mac' : 'windows'

/**
 * What a press types, or null for a key that types nothing here. The physical key decides, so it
 * doesn't matter which language the computer is set to.
 */
export function charactersOf(layout: KeyboardLayout, press: KeyPress): string | null {
  const key = layout.characters[press.code]
  if (!key) return null
  if (press.option) return key.option ?? null
  return (press.shift ? key.shift : key.base) ?? (press.code === 'Space' ? key.base : null)
}

type Presses = ReadonlyMap<string, KeyPress>
const pressesOfLayouts = new Map<LayoutId, Presses>()

/**
 * Apple's arrangement types a taṭwīl from two keys. Shift and the hyphen is the one to teach: the other, left
 * of 1, is in another place on European Macs. Either is right when pressed.
 */
const isNotTaught = (layout: KeyboardLayout, code: string) =>
  layout.id === 'mac-apple' && code === 'Backquote'

/** Every character of a layout with its easiest press: alone before Shift, Shift before Option. */
function listPresses(layout: KeyboardLayout): Presses {
  const presses = new Map<string, KeyPress>()
  const add = (character: string | undefined, press: KeyPress) => {
    if (character && !presses.has(character)) presses.set(character, press)
  }
  const keys = Object.entries(layout.characters).filter(([code]) => !isNotTaught(layout, code))
  keys.forEach(([code, key]) => add(key.base, { code, shift: false, option: false }))
  keys.forEach(([code, key]) => add(key.shift, { code, shift: true, option: false }))
  keys.forEach(([code, key]) => add(key.option, { code, shift: false, option: true }))
  return presses
}

/** The press that types a character, or null when the layout doesn't have it. */
export function pressFor(layout: KeyboardLayout, character: string): KeyPress | null {
  let presses = pressesOfLayouts.get(layout.id)
  if (!presses) {
    presses = listPresses(layout)
    pressesOfLayouts.set(layout.id, presses)
  }
  // a digit is on the same key whether the layout types ٣ or 3
  return presses.get(character) ?? presses.get(otherDigit(character)) ?? null
}
