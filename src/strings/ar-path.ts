import { arabicDigits } from '@/domain/arabic-digits'

export const path = {
  lesson: (number: number) => `الدرس ${arabicDigits(number)}`,
  chapters: {
    homeRow: 'صفّ الارتكاز',
    frequent: 'الـحروف الأكثر دورانًا',
    remaining: 'بقيّة الـحروف',
    hamza: 'الهمزة وصورها',
    firstSigns: 'أوّل العلامات',
    signs: 'بقيّة العلامات والأرقام',
    tashkeel: 'التشكيل (اختياري)',
  },
  mastered: 'أُتقِن',
  passes: (done: number, needed: number) => `${arabicDigits(done)} من ${arabicDigits(needed)}`,
  lockedBranch: 'يُفتح بعد إتقان الـحروف والعلامات',
  locked: 'يُفتح بعد إتقان ما قبله',

  next: 'خطوتك التالية',
  go: 'ابدأ الدرس',
  review: 'تدرّب عليها',
  allMastered: 'أتقنتَ الـحروف والعلامات',
  moreComing: 'الـجمل قيد الإعداد، ولك أن تتعلّم التشكيل.',
  coming: 'مراحل قيد الإعداد',
}
