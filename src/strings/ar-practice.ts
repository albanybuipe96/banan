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
  parts: {
    keys: 'الـمفاتيح',
    words: 'الكلمات',
    phrases: 'العبارات',
    sentences: 'خمس جمل',
    paragraphs: 'فِقرة',
    essays: 'مقالة',
  },
  headings: {
    keys: 'الـمفاتيح الـجديدة',
    words: 'كلمات من الـحروف التي تعلّمتها',
    phrases: 'عبارات من الـمفاتيح التي تعلّمتها',
    review: 'مفاتيح تحتاج إلـىٰ عناية',
  },
  back: 'العودة إلـىٰ الـمسار',

  time: 'الوقت',
  pause: 'إيقاف مؤقت',
  resume: 'متابعة',
  restart: 'البدء من جديد',
  paused: 'توقّف مؤقت: اضغط مفتاح الإدخال للمتابعة',

  accuracy: 'الدقّة',
  speed: 'السرعة',
  line: 'السطر',
  sentence: 'الـجملة',
  page: 'الصفحة',
  // rounded down, so a mark just missed never looks met (the tiny sum is for 0.29 * 100 = 28.99…)
  percent: (share: number) => `${arabicDigits(Math.floor(share * 100 + 1e-9))}٪`,
  wordsPerMinute: (speed: number) => `${arabicDigits(Math.floor(speed + 1e-9))} كلمة/د`,
  lineOf: (line: number, lines: number) => `${arabicDigits(line)} من ${arabicDigits(lines)}`,

  correct: 'احذف الـخطأ بمفتاح الـحذف',
  nextLetter: 'الـحرف التالي',
  nextKey: 'التالي',
  /** Signs are called by their names; letters are known by sight. */
  signNames: {
    ـ: 'التطويل',
    '،': 'الفاصلة',
    '.': 'النقطة',
    '؟': 'علامة الاستفهام',
    '؛': 'الفاصلة الـمنقوطة',
    ':': 'النقطتان',
    '\u064e': 'الفتحة',
    '\u064f': 'الضمّة',
    '\u0650': 'الكسرة',
    '\u0652': 'السكون',
    '\u0651': 'الشدّة',
    '\u064b': 'تنوين الفتح',
    '\u064c': 'تنوين الضم',
    '\u064d': 'تنوين الكسر',
  } as Readonly<Record<string, string>>,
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
  reviewed: 'أحسنتَ! تحسّنت هٰذه الـمفاتيح',
  notYet: 'اقتربتَ، فأعِد الـمحاولة',
  needsAccuracy: (percent: string) => `الـمطلوب دقّة ${percent}، فلا تستعجل.`,
  needsSpeed: (speed: string) => `دقّتك حسنة، والـمطلوب سرعة ${speed}.`,
  weakKeys: 'مفاتيح تحتاج إلـىٰ عناية',
  again: 'مرّة أخرى',
  next: 'الـجزء التالي',
  enterHint: 'أو اضغط مفتاح الإدخال',
}
