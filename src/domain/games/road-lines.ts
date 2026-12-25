/** The lines of a maqāmah as they are typed: without vowels and commas. */
import type { RoadLine } from './game'

const bare = (text: string) => text.replace(/[^\p{L} ]/gu, '')

/** All of them or none: half a story, for want of a letter, would be no story. */
export function roadLines(texts: readonly string[], learned: readonly string[]): RoadLine[] {
  const known = new Set([...learned, ' '])
  const lines = texts.map((text, index) => ({ typed: bare(text), index }))
  return lines.every(({ typed }) => [...typed].every((one) => known.has(one))) ? lines : []
}
