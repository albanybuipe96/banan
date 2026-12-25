import { arabicDigits, withArabicDigits } from '@/domain/arabic-digits'
import type { StageId } from '@/domain/certificates'

const asWritten = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } as const
const gregorian = new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-arab', asWritten)
const hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', asWritten)
const noonOf = (day: string) => new Date(`${day}T12:00:00Z`)

const stages: Readonly<Record<StageId, string>> = {
  letters: 'الـحروف',
  signs: 'العلامات والأرقام',
  tashkeel: 'التشكيل',
  sentences: 'الـجمل',
  paragraphs: 'الفِقرات',
  essays: 'الـمقالات',
  path: 'الـمسار كله',
}
/** After «لإتقان». */
const skills: Readonly<Record<StageId, string>> = {
  letters: 'الكتابة بـحروف العربية كلها',
  signs: 'كتابة الهمزات وعلامات الترقيم والأرقام',
  tashkeel: 'كتابة النصوص بتشكيلها',
  sentences: 'كتابة الـجمل العربية',
  paragraphs: 'كتابة الفِقرات العربية',
  essays: 'كتابة الـمقالات العربية',
  path: 'الكتابة بالعربية، من أول الـحروف إلـىٰ الـمقالات',
}

export const certificates = {
  basmala: 'بسم الله الرحمٰن الرحيم',
  institute: 'معهد الإسناد',
  title: 'شهادة إتقان',
  givenTo: 'تُمنح هٰذه الشهادة إلـىٰ',
  stages,
  skill: (stage: StageId) => `لإتقان ${skills[stage]} علـىٰ لوحة الـمفاتيح`,
  accuracy: (share: number) => `بدقّة ${arabicDigits(share * 100)}٪`,
  speed: (speed: number) => `وسرعة ${arabicDigits(speed)} كلمة في الدقيقة`,
  hijri: (day: string) => withArabicDigits(hijri.format(noonOf(day))),
  gregorian: (day: string) => `${gregorian.format(noonOf(day))} م`,

  intro: 'لكل مرحلة تُتقنها شهادة باسمك من معهد الإسناد، تـحفظها أو تطبعها.',
  progress: (done: number, all: number) =>
    `أتقنتَ ${arabicDigits(done)} من ${arabicDigits(all)} من دروسها`,
  passedOver: 'اجتزتَها باختبار الـمستوىٰ. تدرّب علـىٰ درس منها، فتكون لك شهادتها.',
  show: 'عرض الشهادة',
  earned: (stage: StageId) => `ونلتَ شهادة «${stages[stage]}»`,
  save: 'حفظ PDF',
  print: 'طباعة',
  printOrSave: 'طباعة أو حفظ PDF',
  close: 'رجوع',
  saved: 'حُفظت الشهادة.',
  failed: 'تعذّر حفظ الشهادة. جرّب مكانًا آخر.',
}
