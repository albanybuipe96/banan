/** What the lessons of whole texts are typed from (lessons 26 to 35 of `domain/path/lessons.ts`). */
import { LIVES, STORIES } from './essays'
import { ADAB, KNOWLEDGE, PROPHET } from './paragraphs'
import type { Passage } from './passage'
import { EVERYDAY, HADITH, PROVERBS, SALAF, WISDOM } from './sentences'

export const TEXTS_BY_LESSON: Readonly<Record<number, readonly Passage[]>> = {
  26: EVERYDAY,
  27: WISDOM,
  28: PROVERBS,
  29: SALAF,
  30: HADITH,
  31: ADAB,
  32: KNOWLEDGE,
  33: PROPHET,
  34: STORIES,
  35: LIVES,
}
