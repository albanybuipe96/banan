/**
 * Practice for weak keys: two lines of letters that lean on them, then two lines of words. A weak
 * sign has no lines of letters: it is practised in the phrases that use it.
 */
import { keysLearnedBy, lettersLearnedBy } from '../path/lessons'
import { mixedLine } from './mixed-line'
import type { Random } from './random'
import { LINES_OF_WORDS, wordDrill } from './word-drill'

const LETTER_LINES = 2
/** With fewer than this the same ones would come round too soon: letters instead. */
const FEWEST_WORDS = 6

/** The words, or else the phrases, that hold a weak key and need no key still to be learned. */
function usefulItems(
  items: readonly string[],
  weakKeys: readonly string[],
  learned: readonly string[],
): string[] {
  const useful = items.filter((item) => {
    const characters = [...item].filter((character) => character !== ' ')
    return (
      characters.some((character) => weakKeys.includes(character)) &&
      characters.every((character) => learned.includes(character))
    )
  })
  const words = useful.filter((item) => !item.includes(' '))
  return words.length >= FEWEST_WORDS ? words : useful.filter((item) => item.includes(' '))
}

export function reviewDrill(
  lesson: number,
  weakKeys: readonly string[],
  words: Readonly<Record<number, readonly string[]>>,
  random: Random,
): string[] {
  const letters = lettersLearnedBy(lesson)
  const weakLetters = weakKeys.filter((key) => letters.includes(key))
  const letterLines = (count: number) =>
    Array.from({ length: count }, () => mixedLine(weakLetters, letters, random))
  const useful = usefulItems(Object.values(words).flat(), weakKeys, keysLearnedBy(lesson))
  if (!weakLetters.length) return wordDrill(useful, random)
  if (useful.length < FEWEST_WORDS) return letterLines(LINES_OF_WORDS)
  return [...letterLines(LETTER_LINES), ...wordDrill(useful, random, LINES_OF_WORDS - LETTER_LINES)]
}
