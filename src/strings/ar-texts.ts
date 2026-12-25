import { arabicDigits } from '@/domain/arabic-digits'
import { countOf } from './ar-count'

const words = countOf('كلمة واحدة', 'كلمتان', 'كلمات', 'كلمة')

export const texts = {
  add: 'إضافة نص',
  none: 'الصق نصًا من درس أو كتاب، وتدرّب علـىٰ كتابته كما تتدرّب علـىٰ الـمقالات. والطويل يُقسم جلسات، تُكمل كل واحدة ما قبلها.',
  content: 'النص',
  title: 'العنوان',
  titleHint: 'أول النص إن تُرك فارغًا',
  edit: (title: string) => `تعديل ${title}`,
  remove: 'إزالة النص',
  confirmRemoval: (title: string) => `أتزيل «${title}» من نصوصك؟`,
  withMarks: 'كتابته بالتشكيل والتطويل',
  leftOut: 'يُترك ما ليس علـىٰ لوحة الـمفاتيح العربية:',
  problems: {
    empty: 'الصق نصًا عربيًا أولًا.',
    tooLong: 'النص أطول مما يُحفظ. قسّمه نصّين أو أكثر.',
  },
  words,
  reached: (share: number) => `بلغتَ ${arabicDigits(Math.max(1, Math.floor(share * 100)))}٪`,
  finished: 'أتممتَه',
  unfinished: 'أكمِل من حيث وقفتَ',
}
