import { arabicDigits, withArabicDigits } from '@/domain/arabic-digits'

export const common = {
  appName: 'بَنان',
  appNameLatin: 'BANAN',
  number: arabicDigits,
  /** The digits of a text, as a clock's. */
  digits: withArabicDigits,
}
