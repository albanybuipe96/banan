/**
 * Lists of words and phrases, written as they read.
 *
 * Before lesson 19 teaches the taṭwīl's key, `words` leaves it out of the maintainer's spelling
 * (الـمسلم); from there on, `spelledWords` and `phrases` keep it.
 */
export const spelledWords = (text: string): string[] => text.trim().split(/\s+/)

export const words = (text: string): string[] => spelledWords(text.replaceAll('ـ', ''))

/** One phrase a line. */
export const phrases = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
