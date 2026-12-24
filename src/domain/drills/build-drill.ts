/** The lines to type for a part of a lesson. */
import type { LessonPart } from '../path/lessons'
import { keyDrill } from './key-drill'
import type { Random } from './random'
import { wordDrill } from './word-drill'

export function buildDrill(
  part: LessonPart,
  words: Readonly<Record<number, readonly string[]>>,
  random: Random,
): string[] {
  if (part.kind === 'keys') return keyDrill(part.lesson, random)
  const list = words[part.lesson]
  if (!list?.length) throw new Error(`No words for lesson ${part.lesson}`)
  return wordDrill(list, random)
}
