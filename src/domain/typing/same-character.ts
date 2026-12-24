/**
 * The Mac types ١ ٢ ٣ and Windows 1 2 3 from the same keys: a digit is right in either form.
 * Every other character must be exactly the one in the text.
 */
const ARABIC_ZERO = '٠'.codePointAt(0)!

const plainDigit = (character: string): string => {
  const value = character.codePointAt(0)! - ARABIC_ZERO
  return value >= 0 && value <= 9 ? String(value) : character
}

export const sameCharacter = (a: string, b: string): boolean => plainDigit(a) === plainDigit(b)
