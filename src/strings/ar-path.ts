import { arabicDigits } from '@/domain/arabic-digits'

export const path = {
  lesson: (number: number) => `الدرس ${arabicDigits(number)}`,
  chapters: {
    homeRow: 'صفّ الارتكاز',
    frequent: 'الـحروف الأكثر دورانًا',
    remaining: 'بقيّة الـحروف',
  },
  mastered: 'أُتقِن',
  passes: (done: number, needed: number) => `${arabicDigits(done)} من ${arabicDigits(needed)}`,
  locked: 'يُفتح بعد إتقان ما قبله',

  next: 'خطوتك التالية',
  go: 'ابدأ الدرس',
  review: 'تدرّب عليها',
  allMastered: 'أتقنتَ الـحروف كلها',
  moreComing: 'الـمراحل التالية قيد الإعداد.',
  coming: 'مراحل قيد الإعداد',
}
