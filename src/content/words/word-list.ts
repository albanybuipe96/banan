/**
 * Reads a list of words written with spaces and line breaks between them.
 *
 * The taṭwīl of the maintainer's spelling (الـمسلم) is left out until stage 3 teaches its key
 * (docs/PLAN.md, section 4); so are words with a hamza.
 */
export const wordList = (text: string): string[] => text.replaceAll('ـ', '').trim().split(/\s+/)
