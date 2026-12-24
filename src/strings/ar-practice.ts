import { arabicDigits } from '@/domain/arabic-digits'

export const practice = {
  stages: {
    keys: 'الـمفاتيح',
    words: 'الكلمات',
    signs: 'العلامات',
    sentences: 'الـجمل',
    paragraphs: 'الفِقرات',
    essays: 'الـمقالات',
  },
  parts: { keys: 'الـمفاتيح', words: 'الكلمات', review: 'حروف تحتاج إلـىٰ عناية' },
  headings: {
    keys: 'مفتاحان جديدان',
    words: 'كلمات من الـحروف التي تعلّمتها',
    review: 'حروف تحتاج إلـىٰ عناية',
  },
  back: 'العودة إلـىٰ الـمسار',

  accuracy: 'الدقّة',
  speed: 'السرعة',
  line: 'السطر',
  // rounded down, so a mark just missed never looks met (the tiny sum is for 0.29 * 100 = 28.99…)
  percent: (share: number) => `${arabicDigits(Math.floor(share * 100 + 1e-9))}٪`,
  wordsPerMinute: (speed: number) => `${arabicDigits(Math.floor(speed + 1e-9))} كلمة/د`,
  lineOf: (line: number, lines: number) => `${arabicDigits(line)} من ${arabicDigits(lines)}`,

  nextLetter: 'الـحرف التالي',
  nextSpace: 'الـمسافة بالإبهام',
  fingers: {
    little: 'بالـخنصر',
    ring: 'بالبنصر',
    middle: 'بالوسطى',
    index: 'بالسبّابة',
    thumb: 'بالإبهام',
  },
  hands: { right: 'من اليد اليمنى', left: 'من اليد اليسرى' },
  withShift: 'مع مفتاح Shift',
  keyboard: 'لوحة الـمفاتيح',
}

export const result = {
  mastered: 'أتقنتَ هٰذا الـجزء',
  passed: 'أحسنتَ! مرّة أخرى وتُتقنه',
  reviewed: 'أحسنتَ! تحسّنت هٰذه الـحروف',
  notYet: 'اقتربتَ، فأعِد الـمحاولة',
  needsAccuracy: (percent: string) => `الـمطلوب دقّة ${percent}، فلا تستعجل.`,
  needsSpeed: (speed: string) => `دقّتك حسنة، والـمطلوب سرعة ${speed}.`,
  weakKeys: 'حروف تحتاج إلـىٰ عناية',
  again: 'مرّة أخرى',
  next: 'الـجزء التالي',
  enterHint: 'أو اضغط مفتاح الإدخال',
}
