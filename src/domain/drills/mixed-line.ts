/** A line of letters in groups, leaning on some of them. */
import { pick, type Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const GROUPS_IN_A_LINE = 6
const LETTERS_IN_A_GROUP = 4
/** The share of letters taken from the ones leaned on. */
const LEANING_SHARE = 0.5

function group(leanOn: readonly string[], others: readonly string[], random: Random): string {
  const letters = Array.from({ length: LETTERS_IN_A_GROUP }, () =>
    pick(random() < LEANING_SHARE ? leanOn : others, random),
  ).join('')
  return holdsUnwantedWord(letters) ? group(leanOn, others, random) : letters
}

export const mixedLine = (
  leanOn: readonly string[],
  others: readonly string[],
  random: Random,
): string => Array.from({ length: GROUPS_IN_A_LINE }, () => group(leanOn, others, random)).join(' ')
