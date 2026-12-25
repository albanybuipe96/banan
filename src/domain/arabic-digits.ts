/** The interface shows ٠–٩, never 0–9. */
const DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const arabicDigits = (value: number): string =>
  String(Math.round(value)).replace(/\d/g, (digit) => DIGITS[Number(digit)]!)

/** ٣ for 3 and 3 for ٣; anything else as it is. */
export function otherDigit(character: string): string {
  const value = DIGITS.indexOf(character)
  return value >= 0 ? String(value) : (DIGITS[Number.parseInt(character, 10)] ?? character)
}
