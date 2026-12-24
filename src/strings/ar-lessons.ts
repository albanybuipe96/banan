import { arabicDigits } from '@/domain/arabic-digits'

export const lessons = {
  title: 'الدروس',
  lesson: (number: number) => `الدرس ${arabicDigits(number)}`,
  parts: { keys: 'الـمفاتيح', words: 'الكلمات' },
  mastered: 'أُتقِن',
  passes: (done: number, needed: number) => `${arabicDigits(done)} من ${arabicDigits(needed)}`,
  layoutLabel: 'لوحة الـمفاتيح',
  layouts: { mac: 'ماك', windows: 'ويندوز' },
}
