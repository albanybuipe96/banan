/** Lines of real words, or phrases, from a list, in a new order each time. */
import { shuffle, type Random } from './random'

export const LINES_OF_WORDS = 4
const WORDS_IN_A_LINE = 5
const PHRASES_IN_A_LINE = 2

const isPhrase = (item: string) => item.includes(' ')

export function wordDrill(
  items: readonly string[],
  random: Random,
  lines: number = LINES_OF_WORDS,
): string[] {
  if (!items.length) throw new Error('No words to practise')
  const inALine = items.some(isPhrase) ? PHRASES_IN_A_LINE : WORDS_IN_A_LINE
  // a short list goes round again, reshuffled, rather than giving a short drill
  const chosen: string[] = []
  while (chosen.length < lines * inALine) {
    const round = shuffle(items, random)
    // the same word twice in a row, where two rounds meet
    if (round.length > 1 && round[0] === chosen.at(-1)) round.push(round.shift()!)
    chosen.push(...round)
  }
  return Array.from({ length: lines }, (_, line) =>
    chosen.slice(line * inALine, (line + 1) * inALine).join(' '),
  )
}
