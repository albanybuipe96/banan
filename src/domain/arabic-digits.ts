/** The interface shows ٠–٩, never 0–9. */
const DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const arabicDigits = (value: number): string =>
  String(Math.round(value)).replace(/\d/g, (digit) => DIGITS[Number(digit)]!)
