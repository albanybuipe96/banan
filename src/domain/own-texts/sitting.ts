/** A long text is typed in sittings, each with a result; the next goes on from there. */
import { intoPages, LONGEST_PAGE } from '../drills/text-practice'

/** Some five minutes for a learner who has come this far. */
export const PAGES_IN_A_SITTING = 5

export interface Sitting {
  pages: string[]
  /** The place, in the text's words, that the next sitting starts from. */
  next: number
}

/**
 * @param words the text's words as they are typed (`wordsToType`).
 * @param from  the place to start from; the text begins again after its end.
 * @param longest the characters a page has room for.
 * @returns null when nothing in the text can be typed.
 */
export function sittingFrom(
  words: readonly string[],
  from: number,
  longest = LONGEST_PAGE,
): Sitting | null {
  const pieces: string[] = []
  /** For each piece, the place after the word it belongs to. */
  const places: number[] = []
  let length = 0
  let index = from
  // a page more than a sitting has, to see whether what is left would make one of its own
  for (; index < words.length && length <= (PAGES_IN_A_SITTING + 1) * longest; index++) {
    for (const piece of words[index]!.split(' ').filter(Boolean)) {
      pieces.push(piece)
      places.push(index + 1)
      length += piece.length + 1
    }
  }
  if (!pieces.length) return from > 0 ? sittingFrom(words, 0, longest) : null
  const pages = intoPages(pieces.join(' '), longest)
  // a last page alone joins the sitting before it
  if (index === words.length && pages.length <= PAGES_IN_A_SITTING + 1) {
    return { pages, next: words.length }
  }
  const taken = pages.slice(0, PAGES_IN_A_SITTING)
  const count = taken.join(' ').split(' ').length
  const place = places[count - 1]!
  // cut in the middle of what one sign stands for (ﷺ): the next sitting has it whole
  return { pages: taken, next: places[count] === place ? place - 1 : place }
}
