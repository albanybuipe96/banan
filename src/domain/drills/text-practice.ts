/** What is typed in a lesson of whole texts: a few sentences, or one passage in pages. */
import type { TextTopic } from '../path/lessons'

export interface Passage {
  text: string
  source: string
}

const SENTENCES_IN_A_PRACTICE = 5
/** As much as is read at a glance above the keyboard: about three lines. */
export const LONGEST_PAGE = 200

/** Cuts a text into pages between words, after a full stop or a comma where one is near the end. */
export function intoPages(text: string, longest = LONGEST_PAGE): string[] {
  if (text.length <= longest) return [text]
  const room = text.slice(0, longest + 1)
  const pauses = [...room.matchAll(/[.؟،؛:](?= )/g)].map((match) => match.index + 1)
  const pause = pauses.at(-1) ?? 0
  const cut = pause > longest * 0.6 ? pause : room.lastIndexOf(' ')
  return [text.slice(0, cut), ...intoPages(text.slice(cut + 1), longest)]
}

/**
 * The lines of the next practice, each with its source. Texts come in turn, not by chance, so that
 * all are met before any comes back.
 * @param done how many times the lesson has been practised.
 */
export function textPractice(
  kind: TextTopic,
  passages: readonly Passage[],
  done: number,
  longest = LONGEST_PAGE,
): Passage[] {
  if (kind === 'sentences') {
    return Array.from(
      { length: SENTENCES_IN_A_PRACTICE },
      (_, index) => passages[(done * SENTENCES_IN_A_PRACTICE + index) % passages.length]!,
    )
  }
  const { text, source } = passages[done % passages.length]!
  return intoPages(text, longest).map((page) => ({ text: page, source }))
}
