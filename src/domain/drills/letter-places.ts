/**
 * Letters that have only one place in a word. ة and ى end it: anywhere else ى would join as a
 * tooth with no dots, which nobody can read. إ begins it. (ء can stand inside a word, but drills
 * keep it for the end, its most common place.)
 */
export const isLastOnly = (letter: string): boolean => 'ةىء'.includes(letter)
export const isFirstOnly = (letter: string): boolean => letter === 'إ'
