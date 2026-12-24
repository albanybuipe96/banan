/**
 * The lines that teach a lesson's new keys: first the new keys alone, over and over, then mixed
 * with the keys already known, still leaning on the new ones. The learner's weak keys come up
 * more often among the known ones.
 */
import { keysLearnedBy, newKeysOf } from '../path/lessons'
import { mixedLine } from './mixed-line'
import type { Random } from './random'
import { holdsUnwantedWord } from './unwanted-words'

const MIXED_LINES = 3
/** How many more times a weak key is put among the known ones. */
const WEAK_KEY_WEIGHT = 3

/** For the keys ب and ت: بببب تتتت ببتت تتبب بتبت تبتب. */
function firstLine([first, second]: readonly string[]): string {
  const a = first!
  const b = second!
  return [a.repeat(4), b.repeat(4), a + a + b + b, b + b + a + a, a + b + a + b, b + a + b + a]
    .filter((letters) => !holdsUnwantedWord(letters))
    .join(' ')
}

export function keyDrill(lesson: number, weakKeys: readonly string[], random: Random): string[] {
  const newKeys = newKeysOf(lesson)
  const extra = Array.from({ length: WEAK_KEY_WEIGHT }, () => weakKeys).flat()
  const known = [...keysLearnedBy(lesson), ...extra]
  return [
    firstLine(newKeys),
    ...Array.from({ length: MIXED_LINES }, () => mixedLine(newKeys, known, random)),
  ]
}
