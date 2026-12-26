import { arabicDigits } from '@/domain/arabic-digits'
import type { MasteryMarks } from '@/domain/path/mastery'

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
    about: 'حول بَنان',
  },

  keyboardLooks: {
    hands: 'إظهار اليدين',
    latin: 'الـحروف اللاتينية علـىٰ الـمفاتيح',
  },
  handsFaintness: 'شفافية اليدين',
  handsClearer: 'أوضح',
  handsFainter: 'أخفىٰ',
  background: 'ما وراء الصفحة',
  backgrounds: {
    stars: 'النجوم',
    clock: 'الوادي مع الساعة',
    dawn: 'الوادي فجرًا',
    day: 'الوادي نهارًا',
    dusk: 'الوادي غروبًا',
    night: 'الوادي ليلًا',
  },
  birds: 'طيور في السماء',
  fish: 'أسماك في الـماء',
  lifeAmounts: { none: 'بلا', few: 'قليلة', many: 'كثيرة' },
  theme: 'السِّمة',
  themes: { green: 'الأخضر', lapis: 'اللازوردي', wine: 'العنّابي', night: 'الليلي' },
  cardsClearness: 'شفافية بطاقات الدروس',
  cardsSolid: 'أكثف',
  cardsClear: 'أشفّ',
  textSize: 'حجم النص الذي تكتبه',
  textSizes: { small: 'أصغر', usual: 'معتاد', large: 'أكبر' },
  marks: 'درجات الإتقان',
  marksLevels: { gentle: 'أيسر', usual: 'معتادة', strict: 'أشدّ' },
  marksHint: (accuracy: string, speed: string) =>
    `الكلمات: دقّة ${accuracy} وسرعة ${speed}. وما أتقنتَه يبقىٰ مفتوحًا.`,
  language: 'لغة الواجهة',
  fonts: 'الـخطوط',
  fontsHint: 'أحرف لوحة الـمفاتيح لا تتغيّر.',
  fontFor: { texts: 'خط النصوص', interface: 'خط الواجهة' },
  ownFont: 'الأصلي',
  /** Shown in each font: letters of every shape. */
  fontSample: 'أبجد هوّز حطّي',

  help: (words: MasteryMarks, passes: number) => [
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
      text: `تبلغ دقّة ${arabicDigits(words.accuracy * 100)}٪ ${passes === 2 ? 'مرّتين' : `${arabicDigits(passes)} مرّات`}، وفي الكلمات سرعة ${arabicDigits(words.speed)} كلمة في الدقيقة أيضًا. ثم يُفتح ما بعده.`,
    },
    {
      title: 'مفاتيح مفيدة',
      text: 'مفتاح الإدخال ينقلك إلـىٰ التمرين التالي، ومفتاح Esc يعيدك إلـىٰ الـمسار.',
    },
  ],
}
