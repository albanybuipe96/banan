import { arabicDigits } from '@/domain/arabic-digits'

/** Counting in Arabic: ٣ كلمات, but ١١ كلمة. */
export const countOf =
  (one: string, two: string, few: string, many: string) =>
  (count: number): string => {
    if (count === 1) return one
    if (count === 2) return two
    const isFew = count % 100 >= 3 && count % 100 <= 10
    return `${arabicDigits(count)} ${isFew ? few : many}`
  }
