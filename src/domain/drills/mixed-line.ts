/** A line of letters in groups, leaning on some of them. */
import { isFirstOnly, isLastOnly } from './letter-places'
import { pick, type Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const GROUPS_IN_A_LINE = 6
const LETTERS_IN_A_GROUP = 4
/** The share of letters taken from the ones leaned on. */
const LEANING_SHARE = 0.5
/** A letter with only one place in a group, when leaned on, takes it more often than not. */
const PLACED_SHARE = 0.7

interface Place {
  /** Letters that have no other place than this one. */
  isItsOwn: (letter: string) => boolean
  isAllowed: (letter: string) => boolean
}

const FIRST: Place = { isItsOwn: isFirstOnly, isAllowed: (letter) => !isLastOnly(letter) }
const LAST: Place = { isItsOwn: isLastOnly, isAllowed: (letter) => !isFirstOnly(letter) }
const INSIDE: Place = {
  isItsOwn: () => false,
  isAllowed: (letter) => !isFirstOnly(letter) && !isLastOnly(letter),
}

function letterFor(
  place: Place,
  leanOn: readonly string[],
  others: readonly string[],
  random: Random,
): string {
  const placed = leanOn.filter(place.isItsOwn)
  if (placed.length && random() < PLACED_SHARE) return pick(placed, random)
  const leaning = leanOn.filter(place.isAllowed)
  return pick(
    leaning.length && random() < LEANING_SHARE ? leaning : others.filter(place.isAllowed),
    random,
  )
}

function group(leanOn: readonly string[], others: readonly string[], random: Random): string {
  const places = Array.from({ length: LETTERS_IN_A_GROUP }, (_, index) => {
    if (index === 0) return FIRST
    return index === LETTERS_IN_A_GROUP - 1 ? LAST : INSIDE
  })
  const letters = places.map((place) => letterFor(place, leanOn, others, random)).join('')
  return holdsUnwantedWord(letters) ? group(leanOn, others, random) : letters
}

export const mixedLine = (
  leanOn: readonly string[],
  others: readonly string[],
  random: Random,
): string => Array.from({ length: GROUPS_IN_A_LINE }, () => group(leanOn, others, random)).join(' ')
