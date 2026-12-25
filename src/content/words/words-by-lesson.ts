/** Every lesson's words, or phrases. */
import { FREQUENT_LETTERS_WORDS } from './frequent-letters'
import { HAMZA_WORDS } from './hamza'
import { HOME_ROW_WORDS } from './home-row'
import { REMAINING_LETTERS_WORDS } from './remaining-letters'
import { SIGNS_WORDS } from './signs'
import { TASHKEEL_WORDS } from './tashkeel'

export const WORDS_BY_LESSON: Readonly<Record<number, readonly string[]>> = {
  ...HOME_ROW_WORDS,
  ...FREQUENT_LETTERS_WORDS,
  ...REMAINING_LETTERS_WORDS,
  ...HAMZA_WORDS,
  ...SIGNS_WORDS,
  ...TASHKEEL_WORDS,
}
