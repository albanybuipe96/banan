/**
 * ة and ى only ever end a word. Anywhere else ى would join as a tooth with no dots, which nobody
 * can read, so drills keep both for the end of a group.
 */
const FINAL_ONLY = 'ةى'

export const isFinalOnly = (letter: string): boolean => FINAL_ONLY.includes(letter)
