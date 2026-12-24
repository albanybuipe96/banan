/** Lines of real words from a lesson's list, in a new order each time. */
import { shuffle, type Random } from './random'

const LINES = 4
const WORDS_IN_A_LINE = 5

export function wordDrill(words: readonly string[], random: Random): string[] {
  // a short list goes round again, reshuffled, rather than giving a short drill
  const chosen: string[] = []
  while (chosen.length < LINES * WORDS_IN_A_LINE) {
    const round = shuffle(words, random)
    // the same word twice in a row, where two rounds meet
    if (round.length > 1 && round[0] === chosen.at(-1)) round.push(round.shift()!)
    chosen.push(...round)
  }
  return Array.from({ length: LINES }, (_, line) =>
    chosen.slice(line * WORDS_IN_A_LINE, (line + 1) * WORDS_IN_A_LINE).join(' '),
  )
}
