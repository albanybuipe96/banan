/**
 * The keys drills of stage 3's signs. A sign alone means little, so each is practised where it
 * belongs: punctuation after a word, the taṭwīl after the article, digits in numbers, tashkīl on
 * letters. As everywhere, the first line has the new keys alone, or nearly.
 */
import { pick, type Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const LINES = 3
const line = (length: number, make: (index: number) => string) =>
  Array.from({ length }, (_, index) => make(index)).join(' ')
const lines = (make: () => string) => Array.from({ length: LINES }, make)

/** بت، تب. بت، تب. … then a word before each sign. */
export function punctuationDrill(
  signs: readonly string[],
  words: readonly string[],
  random: Random,
): string[] {
  const GROUPS = 6
  // in turn rather than by chance, so that every sign is practised as much as the others
  const signAt = (index: number) => signs[index % signs.length]!
  return [
    line(GROUPS, (index) => (index % 2 ? 'تب' : 'بت') + signAt(index)),
    ...lines(() => line(GROUPS, (index) => pick(words, random) + signAt(index))),
  ]
}

/** The letters that take a taṭwīl after the article, in the maintainer's spelling. */
const AFTER_TATWEEL = ['م', 'ج', 'ح', 'خ']

/** الـم الـج الـح الـخ … then with two more letters. */
export function tatweelDrill(letters: readonly string[], random: Random): string[] {
  const joining = letters.filter((letter) => /[بتينسكعفقور]/.test(letter))
  const word = (): string => {
    const made = `الـ${pick(AFTER_TATWEEL, random)}${pick(joining, random)}${pick(joining, random)}`
    return holdsUnwantedWord(made) ? word() : made
  }
  return [
    line(6, (index) => `الـ${AFTER_TATWEEL[index % AFTER_TATWEEL.length]}`),
    ...lines(() => line(5, word)),
  ]
}

/** ١١١ ٢٢٢ ٣٣٣ … then numbers of one to four digits, leaning on the new ones. */
export function digitsDrill(
  newDigits: readonly string[],
  known: readonly string[],
  random: Random,
): string[] {
  const LONGEST = 4
  const NEW_SHARE = 0.6
  const number = (length: number): string => {
    const digits = Array.from({ length }, () =>
      pick(random() < NEW_SHARE ? newDigits : known, random),
    ).join('')
    return length > 1 && digits.startsWith('٠') ? number(length) : digits
  }
  return [
    newDigits.map((digit) => digit.repeat(3)).join(' '),
    ...lines(() => line(7, (index) => number((index % LONGEST) + 1))),
  ]
}

const [FATHA, DAMMA, KASRA, SUKUN] = ['\u064e', '\u064f', '\u0650', '\u0652'] as const
const VOWELS = [FATHA, DAMMA, KASRA]
const SHADDA = '\u0651'
const TANWEEN = ['\u064c', '\u064d']
const TANWEEN_FATH = '\u064b'

/** The first lesson's: بَبَ بُبُ بِبِ …, then three letters with their vowels, some with a sukūn. */
function vowelsDrill(letters: readonly string[], random: Random): string[] {
  const vowelled = () => pick(letters, random) + pick(VOWELS, random)
  const group = () =>
    vowelled() + pick(letters, random) + pick([...VOWELS, SUKUN, SUKUN], random) + vowelled()
  return [
    VOWELS.map((vowel) => `ب${vowel}ب${vowel} ب${vowel}ت${SUKUN}`).join(' '),
    ...lines(() => line(5, group)),
  ]
}

/** The second lesson's: a shadda in the middle and a tanwīn at the end. */
function shaddaDrill(letters: readonly string[], random: Random): string[] {
  // in turn, so that all three tanwīns are practised as much
  const endings = [`${TANWEEN_FATH}ا`, ...TANWEEN]
  const group = (index: number) =>
    pick(letters, random) +
    pick(VOWELS, random) +
    pick(letters, random) +
    SHADDA +
    pick(VOWELS, random) +
    pick(letters, random) +
    endings[index % endings.length]
  return [
    [...VOWELS.map((vowel) => `ب${vowel}ت${SHADDA}${vowel}`), 'بًا', 'بٌ', 'بٍ'].join(' '),
    ...lines(() => line(4, group)),
  ]
}

/** Consonants only: a long vowel or a ة takes few of these marks. */
const TAKES_ANY_MARK = /[بتنسمشكعفهقردحجخغثصضذزطظل]/

export function tashkeelDrill(
  marks: readonly string[],
  letters: readonly string[],
  random: Random,
): string[] {
  const carriers = letters.filter((letter) => TAKES_ANY_MARK.test(letter))
  const drill = marks.includes(SHADDA) ? shaddaDrill : vowelsDrill
  return drill(carriers, random)
}
