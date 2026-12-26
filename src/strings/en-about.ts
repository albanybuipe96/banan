import type { about as arabic } from './ar-about'

export const about: typeof arabic = {
  version: (version: string) => `Version ${version}`,
  what: 'Learn to type in Arabic step by step: from two keys to words, sentences and essays.',
  name: '“Banān” is Arabic for the fingertips, which do the typing.',

  institute: 'Isnād Institute',
  developer: 'Developed by',

  textsTitle: 'Where are its texts from?',
  texts:
    'The aḥādīth are from the two Ṣaḥīḥs. The other texts are from the books of Ibn al-Muqaffaʿ, Ibn Hishām, Ibn Ḥazm, Ibn ʿAbd al-Barr, al-Maydānī, Ibn al-Jawzī, al-Nawawī, Ibn Jamāʿa and Ibn al-Qayyim. The everyday sentences were written for the app.',
  maqamat:
    'The journey is from the Maqāmāt of al-Ḥarīrī; its words’ meanings are shortened from al-Sharīshī’s commentary.',

  dataTitle: 'Where is your progress kept?',
  dataOnComputer:
    'On this computer alone. Banan works without the internet, and sends nothing about you.',
  dataInBrowser:
    'In this browser alone. Banan works without the internet, and sends nothing about you.',

  creditsTitle: 'Fonts and icons',
  fonts: 'Free fonts, under the SIL Open Font License:',
  icons: 'The icons are from Lucide, under the ISC licence.',
}
