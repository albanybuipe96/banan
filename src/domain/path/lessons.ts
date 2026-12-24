/**
 * The lessons of stages 1 and 2: the new keys of each, in the order of docs/PLAN.md (the home row,
 * then the letters that open the most words). Each lesson drills its keys, then uses them in
 * words, once there are enough letters for words.
 */
export const LESSON_KEYS = [
  'بت',
  'ال',
  'ين',
  'سم',
  'شك',
  'عف',
  'هق',
  'ور',
  'دة',
  'حج',
  'خى',
  'غث',
  'صض',
  'ذز',
  'طظ',
] as const

export type PartKind = 'keys' | 'words'

/** One thing to practise: the keys, or the words, of a lesson (counted from 1). */
export interface LessonPart {
  lesson: number
  kind: PartKind
}

const FIRST_LESSON_WITH_WORDS = 2

export const newKeysOf = (lesson: number): string[] => [...(LESSON_KEYS[lesson - 1] ?? '')]

/** Every key learned by the end of a lesson. */
export const keysLearnedBy = (lesson: number): string[] =>
  LESSON_KEYS.slice(0, lesson).flatMap((keys) => [...keys])

export const partsOf = (lesson: number): LessonPart[] => [
  { lesson, kind: 'keys' },
  ...(lesson >= FIRST_LESSON_WITH_WORDS ? [{ lesson, kind: 'words' } as const] : []),
]

/** Every part of the first `lessons` lessons, in the order they are learned. */
export const partsInOrder = (lessons: number): LessonPart[] =>
  Array.from({ length: lessons }, (_, index) => partsOf(index + 1)).flat()

export const partId = (part: LessonPart): string => `${part.lesson}-${part.kind}`
