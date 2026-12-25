/**
 * A learner's own text as it is typed: whatever was pasted, brought to what the keyboard can type.
 * The text itself is kept as it was pasted; this is worked out each time, for the keyboard in use.
 */

/** The marks over and under letters, and the taṭwīl: what a text can be typed without. */
const ORNAMENTS = /[\p{Mn}ـ]/gu

export const hasOrnaments = (text: string): boolean => /[\p{Mn}ـ]/u.test(text)

/** Written in one sign, typed in words. Those with a decomposition of their own (ﷺ) aren't here. */
const IN_WORDS: Readonly<Record<string, string>> = {
  '\ufd40': 'رحمه الله',
  '\ufd41': 'رضي الله عنه',
  '\ufd42': 'رضي الله عنها',
  '\ufd43': 'رضي الله عنهم',
  '\ufd44': 'رضي الله عنهما',
  '\ufd45': 'رضي الله عنهن',
  '\ufd47': 'عليه السلام',
  '\ufd48': 'عليهم السلام',
  '\ufd49': 'عليهما السلام',
  '\ufd4a': 'عليه الصلاة والسلام',
  '\ufd4d': 'عليها السلام',
  '\ufd4e': 'تبارك وتعالى',
  '\ufd4f': 'رحمهم الله',
  '…': '...',
}

/** What may stand for a sign the keyboard doesn't have, best first. */
const STAND_INS: Readonly<Record<string, string>> = {
  '«': '"',
  '»': '"',
  '“': '"',
  '”': '"',
  '„': '"',
  "'": '’"',
  '‘': '\'"',
  '’': '\'"',
  '–': '-',
  '—': '-',
  '−': '-',
  '٪': '%',
  '%': '٪',
  ',': '،',
  ';': '؛',
  '?': '؟',
  '﴾': '(',
  '﴿': ')',
  ٱ: 'ا',
  ی: 'ي',
  ک: 'ك',
}

/** Longer than any word: a line drawn with taṭwīl or dashes, or an address. */
const LONGEST_WORD = 60

const HAS_LETTERS = /[\p{L}\p{N}]/u

export type CanType = (character: string) => boolean

/** Letters copied from a PDF may be glyphs, one for each shape; and لا or ﷺ a single one. */
const spelledOut = (text: string): string =>
  text
    .replace(/[\ufd40-\ufd4f…]/g, (sign) => IN_WORDS[sign] ?? sign)
    .replace(/[\ufb50-\ufd3d\ufd50-\ufdff\ufe70-\ufefc]/g, (glyph) => glyph.normalize('NFKC'))
    // NFC puts a hamza or madda written apart back on its letter
    .normalize('NFC')

const typed = (character: string, canType: CanType): string =>
  canType(character)
    ? character
    : ([...(STAND_INS[character] ?? '')].find((other) => canType(other)) ?? '')

const isSpace = (character: string) => /\s/.test(character)

/**
 * The text's words, each as it is typed: empty where nothing of it can be, and several where one
 * sign stands for them. So a place in the text, counted in words, means the same for every keyboard
 * and with or without the marks.
 */
export function wordsToType(text: string, withOrnaments: boolean, canType: CanType): string[] {
  return wordsOf(text).map((word) => {
    const plain = withOrnaments ? spelledOut(word) : spelledOut(word).replace(ORNAMENTS, '')
    const all = [...plain].map((one) => (isSpace(one) ? ' ' : typed(one, canType))).join('')
    // of a word in another language only its brackets would be left
    const isLost = HAS_LETTERS.test(plain) && !HAS_LETTERS.test(all)
    return isLost || all.length > LONGEST_WORD ? '' : all.trim()
  })
}

export const wordsOf = (text: string): string[] => text.split(/\s+/).filter(Boolean)

/** Direction marks, joiners and the like: nobody sees them, so nobody misses them. */
const UNSEEN = /[\p{Cf}\p{Cc}\s]/u

/** What in the text will not be typed, each once, for the learner to know. */
export function leftOut(text: string, canType: CanType): string[] {
  const missing = [...new Set(spelledOut(text).replace(ORNAMENTS, ''))]
  return missing.filter((one) => !UNSEEN.test(one) && !typed(one, canType))
}

const LONGEST_TITLE = 40

/** For a text without a title: how it begins. */
export function titleFrom(text: string): string {
  const words = wordsOf(spelledOut(text.slice(0, 1000)).replace(ORNAMENTS, '')).slice(0, 6)
  while (words.length > 1 && words.join(' ').length > LONGEST_TITLE) words.pop()
  return words
    .join(' ')
    .slice(0, LONGEST_TITLE)
    .replace(/[،؛:.,;]+$/, '')
}
