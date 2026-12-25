/** The marks written over and under letters (tashkīl): characters that need a letter to sit on. */
const MARK = /^\p{Mn}$/u

export const isMark = (character: string): boolean => MARK.test(character)

/** A character as it can be shown alone: a mark sits on a taṭwīl, as in «ـَ». */
export const shownAlone = (character: string): string =>
  isMark(character) ? `ـ${character}` : character

const SHADDA = '\u0651'

/** Shadda before its vowel, the order in which people type them; the page looks the same. */
export const shaddaFirst = (text: string): string =>
  text.replace(/([\u064b-\u0650])\u0651/g, `${SHADDA}$1`)
