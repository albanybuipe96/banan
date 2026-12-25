/**
 * The Mac types ١ ٢ ٣ and Windows 1 2 3 from the same keys: a digit is right in either form.
 * Every other character must be exactly the one in the text.
 */
import { otherDigit } from '../arabic-digits'

export const sameCharacter = (a: string, b: string): boolean => a === b || otherDigit(a) === b
