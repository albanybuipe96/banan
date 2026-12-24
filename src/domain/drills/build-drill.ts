/** The lines to type for a part of a lesson, or for the weak keys. */
import type { LessonPart } from '../path/lessons'
import { keyDrill } from './key-drill'
import type { Random } from './random'
import { reviewDrill } from './review-drill'
import { wordDrill } from './word-drill'

export interface DrillMaterial {
  words: Readonly<Record<number, readonly string[]>>
  weakKeys: readonly string[]
}

export function buildDrill(part: LessonPart, material: DrillMaterial, random: Random): string[] {
  const { words, weakKeys } = material
  if (part.kind === 'keys') return keyDrill(part.lesson, weakKeys, random)
  if (part.kind === 'review') return reviewDrill(part.lesson, weakKeys, words, random)
  const list = words[part.lesson]
  if (!list?.length) throw new Error(`No words for lesson ${part.lesson}`)
  return wordDrill(list, random)
}
