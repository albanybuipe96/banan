/** Every lesson's words. */
import { FREQUENT_LETTERS_WORDS } from './frequent-letters'
import { HOME_ROW_WORDS } from './home-row'
import { REMAINING_LETTERS_WORDS } from './remaining-letters'

export const WORDS_BY_LESSON: Readonly<Record<number, readonly string[]>> = {
  ...HOME_ROW_WORDS,
  ...FREQUENT_LETTERS_WORDS,
  ...REMAINING_LETTERS_WORDS,
}
