import { arabicDigits, withArabicDigits } from '@/domain/arabic-digits'

const day = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const noonOf = (date: string) => new Date(`${date}T12:00:00Z`)

export const progress = {
  period: 'الـمدّة',
  periods: { fortnight: 'أسبوعان', quarter: 'ثلاثة أشهر', all: 'منذ البداية' },
  practices: 'التمارين',
  days: 'أيام التدرّب',
  bestSpeed: 'أفضل سرعة',
  accuracy: 'متوسّط الدقّة',
  nothing: 'تدرّب مرّة، فيظهر هنا تقدّمك يومًا بعد يوم وحال كل مفتاح.',
  nothingInPeriod: 'لا تمارين في هٰذه الـمدّة.',
  nothingInWords: 'تظهر السرعة حين تكتب كلمات.',

  speedByDay: 'السرعة',
  accuracyByDay: 'الدقّة',
  masteryMark: 'الإتقان',
  date: (date: string) => day.format(noonOf(date)),

  keys: 'حال الـمفاتيح',
  measure: 'ما يُنظر فيه',
  measures: { accuracy: 'الدقّة', speed: 'السرعة' },
  levels: {
    accuracy: ['متقن', 'فيه خطأ قليل', 'يحتاج إلـىٰ عناية', 'كثير الـخطأ'],
    speed: ['كعادتك', 'أبطأ قليلًا', 'بطيء', 'بطيء جدًّا'],
  },
  notJudged: 'لم تضغطه بعدُ ما يكفي',
  presses: 'الضغطات',
  time: 'زمن الضغطة',
  seconds: (milliseconds: number) =>
    `${withArabicDigits((milliseconds / 1000).toFixed(1)).replace('.', '٫')} ث`,
  weakKeys: 'مفاتيح تحتاج إلـىٰ عناية',
  practiseThem: 'تدرّب عليها',

  table: 'الأرقام في جدول',
  day: 'اليوم',
  key: 'الـمفتاح',
  space: 'الـمسافة',
  count: (value: number) => arabicDigits(value),
}
