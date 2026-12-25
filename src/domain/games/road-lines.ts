/** The lines of a maqāmah as they are typed: without vowels and commas. */
import type { RoadLine } from './game'

const bare = (text: string) => text.replace(/[^\p{L} ]/gu, '')

/** @param learned the letters the learner knows: the others are counted, as they take longer to find. */
export function roadLines(texts: readonly string[], learned: readonly string[]): RoadLine[] {
  const known = new Set([...learned, ' '])
  return texts.map((text) => {
    const typed = bare(text)
    return { typed, unknown: [...typed].filter((one) => !known.has(one)).length }
  })
}
