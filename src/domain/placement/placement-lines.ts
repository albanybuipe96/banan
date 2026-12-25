/**
 * The placement test: a line for every few lessons, in the path's order, then sentences and a page
 * of a paragraph. It stops at the first step that isn't passed (`placement.ts`).
 */
import { intoPages, type Passage } from '../drills/text-practice'
import { pick, shuffle, type Random } from '../drills/random'
import { newKeysOf, topicOf, type LessonTopic } from '../path/lessons'

export interface PlacementStep {
  /** The first and last lesson it stands for. */
  from: number
  to: number
}

export const PLACEMENT_STEPS: readonly PlacementStep[] = [
  { from: 1, to: 5 },
  { from: 6, to: 10 },
  { from: 11, to: 15 },
  { from: 16, to: 19 },
  { from: 20, to: 23 },
  { from: 26, to: 30 },
  { from: 31, to: 33 },
]

/** Where one starts who passes them all: the essays are never passed over. */
export const HIGHEST_PLACE = 34

export const lessonsOf = ({ from, to }: PlacementStep): number[] =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index)

/** Enough to tell a slip from a key that isn't known. */
const TIMES_A_KEY = 3
/** Signs and digits come in phrases, which are long; and a lesson of digits has five to judge by. */
const TIMES_IN_PHRASES: Partial<Record<LessonTopic, number>> = { punctuation: 2, digits: 1 }

/** Real words with every new key of these lessons in them, few enough for a line or two. */
export function keyLine(
  lessons: readonly number[],
  words: Readonly<Record<number, readonly string[]>>,
  random: Random,
): string {
  const missing = new Map(
    lessons.flatMap((lesson) =>
      newKeysOf(lesson).map((key) => [key, TIMES_IN_PHRASES[topicOf(lesson)] ?? TIMES_A_KEY]),
    ),
  )
  const left = new Set(shuffle([...new Set(lessons.flatMap((one) => words[one] ?? []))], random))
  /** How much of what is missing a word has, for its length. */
  const worth = (word: string) => {
    const has = [...missing].map(([key, times]) => Math.min(word.split(key).length - 1, times))
    return has.reduce((sum, count) => sum + count, 0) / (word.length + 1)
  }
  const chosen: string[] = []
  while ([...missing.values()].some((times) => times > 0)) {
    const best = [...left].reduce((a, b) => (worth(b) > worth(a) ? b : a))
    if (worth(best) === 0) break
    left.delete(best)
    chosen.push(best)
    for (const [key, times] of missing) {
      missing.set(key, Math.max(times - (best.split(key).length - 1), 0))
    }
  }
  return shuffle(chosen, random).join(' ')
}

const SENTENCES = 2

export function placementLines(
  words: Readonly<Record<number, readonly string[]>>,
  texts: Readonly<Record<number, readonly Passage[]>>,
  random: Random,
): string[] {
  return PLACEMENT_STEPS.map((step) => {
    if (step.from < 26) return keyLine(lessonsOf(step), words, random)
    const passages = texts[step.from]!.map(({ text }) => text)
    if (topicOf(step.from) === 'sentences') {
      return shuffle(passages, random).slice(0, SENTENCES).join(' ')
    }
    return intoPages(pick(passages, random))[0]!
  })
}
