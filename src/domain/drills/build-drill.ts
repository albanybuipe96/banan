/** The lines to type for a part of a lesson, or for the weak keys. */
import {
  keysLearnedBy,
  lettersLearnedBy,
  newKeysOf,
  topicOf,
  type LessonPart,
} from '../path/lessons'
import { keyDrill } from './key-drill'
import type { Random } from './random'
import { reviewDrill } from './review-drill'
import { digitsDrill, punctuationDrill, tashkeelDrill, tatweelDrill } from './sign-drills'
import { wordDrill } from './word-drill'

export interface DrillMaterial {
  words: Readonly<Record<number, readonly string[]>>
  weakKeys: readonly string[]
}

const isDigit = (key: string) => /[٠-٩]/.test(key)

function keysDrill(lesson: number, { words, weakKeys }: DrillMaterial, random: Random): string[] {
  const newKeys = newKeysOf(lesson)
  const letters = lettersLearnedBy(lesson)
  switch (topicOf(lesson)) {
    case 'tatweel':
      return tatweelDrill(letters, random)
    case 'punctuation': {
      // the words of hamza's last lesson and before: all their letters are known by now
      const known = Object.values(words)
        .flat()
        .filter((word) => [...word].every((letter) => letters.includes(letter)))
      return punctuationDrill(newKeys, known, random)
    }
    case 'digits':
      return digitsDrill(newKeys, keysLearnedBy(lesson).filter(isDigit), random)
    case 'tashkeel':
      return tashkeelDrill(newKeys, letters, random)
    default:
      return keyDrill(lesson, weakKeys, random)
  }
}

export function buildDrill(part: LessonPart, material: DrillMaterial, random: Random): string[] {
  const { words, weakKeys } = material
  if (part.kind === 'keys') return keysDrill(part.lesson, material, random)
  if (part.kind === 'review') return reviewDrill(part.lesson, weakKeys, words, random)
  return wordDrill(words[part.lesson] ?? [], random)
}
