/** Practice for weak keys: two lines of letters that lean on them, then two lines of words. */
import { keysLearnedBy } from '../path/lessons'
import { mixedLine } from './mixed-line'
import type { Random } from './random'
import { wordDrill } from './word-drill'

const LETTER_LINES = 2
const WORD_LINES = 2
/** With fewer words than this the same ones would come round too soon: letters instead. */
const FEWEST_WORDS = 6

export function reviewDrill(
  lesson: number,
  weakKeys: readonly string[],
  words: Readonly<Record<number, readonly string[]>>,
  random: Random,
): string[] {
  const learned = keysLearnedBy(lesson)
  const letterLines = (count: number) =>
    Array.from({ length: count }, () => mixedLine(weakKeys, learned, random))
  const useful = Object.values(words)
    .flat()
    .filter((word) => {
      const letters = [...word]
      return (
        letters.some((letter) => weakKeys.includes(letter)) &&
        letters.every((letter) => learned.includes(letter))
      )
    })
  if (useful.length < FEWEST_WORDS) return letterLines(LETTER_LINES + WORD_LINES)
  return [...letterLines(LETTER_LINES), ...wordDrill(useful, random).slice(0, WORD_LINES)]
}
