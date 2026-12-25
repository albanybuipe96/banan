import { arabicDigits } from '@/domain/arabic-digits'
import { MASTERY_MARKS, PASSES_NEEDED } from '@/domain/path/mastery'

const percent = arabicDigits(MASTERY_MARKS.words.accuracy * 100)
const speed = arabicDigits(MASTERY_MARKS.words.speed)
const tries = PASSES_NEEDED === 2 ? 'مرّتين' : `${arabicDigits(PASSES_NEEDED)} مرّات`

export const panels = {
  tools: 'أدوات البرنامج',
  close: 'إغلاق',
  titles: {
    progress: 'تقدّمك',
    texts: 'نصوصي',
    games: 'الألعاب',
    certificates: 'الشهادات',
    help: 'الـمساعدة',
    sound: 'الأصوات',
    settings: 'الإعدادات',
    account: 'الـمتعلّم',
  },
  inPreparation: 'قيد الإعداد',
  coming: {
    progress: 'رسوم تبيّن سرعتك ودقّتك يومًا بعد يوم، وحال كل مفتاح.',
    texts: 'الصق أي نص تريده، من درس أو كتاب، وتدرّب علـىٰ كتابته.',
    games: 'ألعاب قصيرة تزيد سرعتك وتثبّت مواضع الـمفاتيح.',
    certificates: 'شهادة تُطبع باسمك كلما أتممتَ مرحلة.',
  },

  practices: 'التمارين',
  bestSpeed: 'أفضل سرعة',
  lastAccuracy: 'آخر دقّة',

  keyboardLooks: {
    hands: 'إظهار اليدين',
    latin: 'الـحروف اللاتينية علـىٰ الـمفاتيح',
  },
  handsFaintness: 'شفافية اليدين',
  handsClearer: 'أوضح',
  handsFainter: 'أخفىٰ',
  fonts: 'الـخطوط',
  fontsHint: 'أحرف لوحة الـمفاتيح لا تتغيّر.',
  fontFor: { texts: 'خط النصوص', interface: 'خط الواجهة' },
  ownFont: 'الأصلي',
  /** Shown in each font: letters of every shape. */
  fontSample: 'أبجد هوّز حطّي',
  comingSettings: {
    themes: 'السِّمات',
    language: 'لغة الواجهة',
    textSize: 'حجم النص',
    marks: 'درجات الإتقان',
  },

  help: [
    {
      title: 'ضع أصابعك',
      text: 'السبّابتان علـىٰ ب وت، حيث تحسّ بالبروز الصغير، وبقية الأصابع بجوارهما. وارجع إلـىٰ موضعك بعد كل ضغطة.',
    },
    {
      title: 'انظر إلـىٰ الشاشة',
      text: 'اللوحة الـمرسومة تدلّك علـىٰ الـمفتاح والإصبع، فلا حاجة إلـىٰ النظر إلـىٰ يديك.',
    },
    {
      title: 'كيف تُتقن الـجزء؟',
      text: `تبلغ دقّة ${percent}٪ ${tries}، وفي الكلمات سرعة ${speed} كلمة في الدقيقة أيضًا. ثم يُفتح ما بعده.`,
    },
    {
      title: 'مفاتيح مفيدة',
      text: 'مفتاح الإدخال ينقلك إلـىٰ التمرين التالي، ومفتاح Esc يعيدك إلـىٰ الـمسار.',
    },
  ],
  about: (version: string) => `بَنان ${version}، من معهد الإسناد`,
}
