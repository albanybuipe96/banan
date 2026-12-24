/**
 * Letters put together by chance sometimes spell a coarse or ugly word, and this app is used in
 * classes: a group holding one of these is thrown away and made again. Add to the list freely.
 */
const UNWANTED = [
  'كس',
  'نيك',
  'ناك',
  'زب',
  'طيز',
  'خرا',
  'خرى',
  'عرص',
  'قحب',
  'شرم',
  'لوط',
  'زنا',
  'زنى',
  'سكس',
  'بز',
  'فسا',
  'ضرط',
  'لعن',
  'كلب',
  'سب',
  'خول',
  'طز',
  'شخ',
  'خنث',
  'دعر',
  'عهر',
  'خصي',
  'بظر',
  'دبر',
  'فرج',
  'نكح',
  'حقر',
  'قذر',
  'وسخ',
  'خنز',
  'حمار',
  'جحش',
  'غبي',
  'كفر',
]

export const holdsUnwantedWord = (letters: string): boolean =>
  UNWANTED.some((word) => letters.includes(word))
