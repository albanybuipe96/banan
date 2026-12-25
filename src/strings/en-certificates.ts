import type { StageId } from '@/domain/certificates'

const asWritten = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' } as const
const gregorian = new Intl.DateTimeFormat('en-GB', asWritten)
const hijri = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', asWritten)
const noonOf = (day: string) => new Date(`${day}T12:00:00Z`)

const stages: Readonly<Record<StageId, string>> = {
  letters: 'Letters',
  signs: 'Signs and digits',
  tashkeel: 'Tashkīl',
  sentences: 'Sentences',
  paragraphs: 'Paragraphs',
  essays: 'Essays',
  path: 'The whole path',
}
/** After “for mastering”. */
const skills: Readonly<Record<StageId, string>> = {
  letters: 'all the letters of Arabic',
  signs: 'hamza, punctuation and digits in Arabic',
  tashkeel: 'Arabic with its tashkīl',
  sentences: 'sentences in Arabic',
  paragraphs: 'paragraphs in Arabic',
  essays: 'essays in Arabic',
  path: 'typing in Arabic, from the first letters to essays,',
}

export const certificates = {
  basmala: 'In the name of Allah, the Most Gracious, the Most Merciful',
  institute: 'Isnād Institute',
  title: 'Certificate of Mastery',
  givenTo: 'This certificate is awarded to',
  stages,
  skill: (stage: StageId) => `for mastering ${skills[stage]} on the keyboard`,
  accuracy: (share: number) => `with an accuracy of ${Math.round(share * 100)}%`,
  speed: (speed: number) => `and a speed of ${Math.round(speed)} words a minute`,
  hijri: (day: string) => hijri.format(noonOf(day)),
  gregorian: (day: string) => gregorian.format(noonOf(day)),

  intro:
    'For every stage you master there is a certificate in your name from Isnād Institute, to save or print.',
  progress: (done: number, all: number) => `${done} of its ${all} lessons mastered`,
  passedOver:
    'The placement test took you past it. Practise a lesson of it, and its certificate is yours.',
  show: 'Show the certificate',
  earned: (stage: StageId) => `And you have earned the certificate “${stages[stage]}”`,
  save: 'Save as PDF',
  print: 'Print',
  printOrSave: 'Print or save as PDF',
  close: 'Back',
  saved: 'The certificate is saved.',
  failed: 'The certificate couldn’t be saved. Try another place.',
}
