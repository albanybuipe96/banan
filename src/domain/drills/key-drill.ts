/**
 * The lines that teach a lesson's new letters: first the new keys alone, over and over, then mixed
 * with the keys already known, still leaning on the new ones. The learner's weak keys come up
 * more often among the known ones.
 */
import { lettersLearnedBy, newKeysOf } from '../path/lessons'
import { isLastOnly } from './letter-places'
import { mixedLine } from './mixed-line'
import type { Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const MIXED_LINES = 3
/** How many more times a weak key is put among the known ones. */
const WEAK_KEY_WEIGHT = 3

/**
 * For the keys ب and ت: بببب تتتت ببتت تتبب بتبت تبتب. For د and ة, which must come last:
 * دددد دة ددة دددة ددة دة.
 */
function firstLine([first, second]: readonly string[]): string {
  const a = first!
  const b = second!
  const groups = isLastOnly(b)
    ? [a.repeat(4), a + b, a.repeat(2) + b, a.repeat(3) + b, a.repeat(2) + b, a + b]
    : [a.repeat(4), b.repeat(4), a + a + b + b, b + b + a + a, a + b + a + b, b + a + b + a]
  return groups.filter((letters) => !holdsUnwantedWord(letters)).join(' ')
}

export function keyDrill(lesson: number, weakKeys: readonly string[], random: Random): string[] {
  const newKeys = newKeysOf(lesson)
  const letters = lettersLearnedBy(lesson)
  const weakLetters = weakKeys.filter((key) => letters.includes(key))
  const extra = Array.from({ length: WEAK_KEY_WEIGHT }, () => weakLetters).flat()
  const known = [...letters, ...extra]
  return [
    firstLine(newKeys),
    ...Array.from({ length: MIXED_LINES }, () => mixedLine(newKeys, known, random)),
  ]
}
