import { arabicDigits } from '../arabic-digits'
import type { KeyboardLayout } from './types'
import { WINDOWS_LAYOUT } from './windows-layout'

const digits = Array.from({ length: 10 }, (_, digit) => {
  const code = `Digit${digit}`
  return [code, { ...WINDOWS_LAYOUT.characters[code], base: arabicDigits(digit) }] as const
})

/**
 * «Arabic - PC» on the Mac: the letters where a PC has them, and the digits ١ ٢ ٣. This is the one the
 * maintainer types on, and the letters were checked against his picture of it. With Shift the keys
 * are taken to be as on Windows: that is still to be checked on a real Mac.
 */
export const MAC_PC_LAYOUT: KeyboardLayout = {
  id: 'mac',
  keys: 'mac',
  characters: { ...WINDOWS_LAYOUT.characters, ...Object.fromEntries(digits) },
}
