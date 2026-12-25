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
    sentences: 'الـجمل',
    paragraphs: 'الفِقرات',
    essays: 'الـمقالات',
  },
  pages: { keys: 'الـحروف', texts: 'النصوص' },
  pagesLabel: 'صفحات الـمسار',
  /** What the lessons of whole texts are taken from. */
  texts: {
    26: 'كل يوم',
    27: 'حِكَم',
    28: 'أمثال',
    29: 'السلف',
    30: 'أحاديث',
    31: 'أدب',
    32: 'علم',
    33: 'هدي النبي ﷺ',
    34: 'قصص',
    35: 'سِيَر',
  } as Readonly<Record<number, string>>,
  mastered: 'أُتقِن',
  passes: (done: number, needed: number) => `${arabicDigits(done)} من ${arabicDigits(needed)}`,
  lockedBranch: 'يُفتح بعد إتقان الـحروف والعلامات',
  locked: 'يُفتح بعد إتقان ما قبله',

  reward: 'مكافأة الدرس',
  next: 'خطوتك التالية',
  go: 'ابدأ الدرس',
  review: 'تدرّب عليها',
  goOn: 'أكمِل',
  allMastered: 'أتقنتَ الـمسار كلّه',
  allMasteredHint: 'ولك أن تعود إلـىٰ أيّ درس متىٰ شئت.',
}
