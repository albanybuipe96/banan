/** A line of letters in groups, leaning on some of them. */
import { isFinalOnly } from './final-letters'
import { pick, type Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const GROUPS_IN_A_LINE = 6
const LETTERS_IN_A_GROUP = 4
/** The share of letters taken from the ones leaned on. */
const LEANING_SHARE = 0.5
/** ة and ى have only the end of a group, so when leaned on they take it more often than not. */
const FINAL_SHARE = 0.7

const inside = (letters: readonly string[]) => letters.filter((letter) => !isFinalOnly(letter))

function insideLetter(leanOn: readonly string[], others: readonly string[], random: Random) {
  const leaning = inside(leanOn)
  return pick(leaning.length && random() < LEANING_SHARE ? leaning : inside(others), random)
}

function lastLetter(leanOn: readonly string[], others: readonly string[], random: Random) {
  const finals = leanOn.filter(isFinalOnly)
  if (finals.length && random() < FINAL_SHARE) return pick(finals, random)
  return pick(random() < LEANING_SHARE ? leanOn : others, random)
}

function group(leanOn: readonly string[], others: readonly string[], random: Random): string {
  const start = Array.from({ length: LETTERS_IN_A_GROUP - 1 }, () =>
    insideLetter(leanOn, others, random),
  )
  const letters = start.join('') + lastLetter(leanOn, others, random)
  return holdsUnwantedWord(letters) ? group(leanOn, others, random) : letters
}

export const mixedLine = (
  leanOn: readonly string[],
  others: readonly string[],
  random: Random,
): string => Array.from({ length: GROUPS_IN_A_LINE }, () => group(leanOn, others, random)).join(' ')
