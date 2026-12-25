import { arabicDigits } from '@/domain/arabic-digits'

export const learners = {
  welcome: 'مرحبًا بك في بَنان',
  intro: 'تعلُّم الكتابة بالعربية خطوةً خطوة: من أول مفتاحين إلـىٰ الـمقال الكامل.',
  title: 'مَن يتعلّم اليوم؟',
  progress: (mastered: number, all: number) =>
    `أتقن ${arabicDigits(mastered)} من ${arabicDigits(all)}`,
  change: 'تغيير الـمتعلّم',

  name: 'الاسم',
  layoutLabel: 'لوحة الـمفاتيح',
  layouts: { mac: 'ماك', 'mac-apple': 'ماك آبل', windows: 'ويندوز' },
  /**
   * The bottom row's first keys, where they differ most. Arabic is read from the right, so the last
   * written here is the leftmost, as on the keyboard.
   */
  layoutLetters: { mac: 'ر ؤ ء ئ', 'mac-apple': 'د ذ ط ظ', windows: 'ر ؤ ء ئ' },
  begin: 'ابدأ',
  save: 'حفظ',
  cancel: 'إلغاء',
  add: 'متعلّم جديد',
  edit: 'تعديل',
  remove: 'حذف',
  confirmRemoval: (name: string) =>
    `سيُحذف \u2068${name}\u2069 وكل ما أنجزه، ولا يمكن استرجاعه. هل تريد الـحذف؟`,
  keep: 'لا، أبقِه',
  removeForGood: 'نعم، احذفه',
  notSaved: 'تعذّر الـحفظ علـىٰ هٰذا الـجهاز، فقد يضيع تقدّمك إذا أغلقتَ البرنامج.',
}
