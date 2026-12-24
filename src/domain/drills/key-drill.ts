/**
 * The lines that teach a lesson's new keys: first the new keys alone, over and over, then mixed
 * with the keys already known, still leaning on the new ones.
 */
import { keysLearnedBy, newKeysOf } from '../path/lessons'
import { pick, type Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const GROUPS_IN_A_LINE = 6
const LETTERS_IN_A_GROUP = 4
const MIXED_LINES = 3
/** In mixed lines, the share of letters taken from the new keys. */
const NEW_KEYS_SHARE = 0.5

/** For the keys ب and ت: بببب تتتت ببتت تتبب بتبت تبتب. */
function firstLine([first, second]: readonly string[]): string {
  const a = first!
  const b = second!
  return [a.repeat(4), b.repeat(4), a + a + b + b, b + b + a + a, a + b + a + b, b + a + b + a]
    .filter((group) => !holdsUnwantedWord(group))
    .join(' ')
}

function mixedGroup(newKeys: readonly string[], known: readonly string[], random: Random): string {
  const letters = Array.from({ length: LETTERS_IN_A_GROUP }, () =>
    pick(random() < NEW_KEYS_SHARE ? newKeys : known, random),
  ).join('')
  return holdsUnwantedWord(letters) ? mixedGroup(newKeys, known, random) : letters
}

export function keyDrill(lesson: number, random: Random): string[] {
  const newKeys = newKeysOf(lesson)
  const known = keysLearnedBy(lesson)
  const mixedLine = () =>
    Array.from({ length: GROUPS_IN_A_LINE }, () => mixedGroup(newKeys, known, random)).join(' ')
  return [firstLine(newKeys), ...Array.from({ length: MIXED_LINES }, mixedLine)]
}
