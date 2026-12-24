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

/** `review` is practice for weak keys: beside the path, never needed to go on. */
export type PartKind = 'keys' | 'words' | 'review'

export const LESSON_COUNT = LESSON_KEYS.length

/** One thing to practise: the keys, or the words, of a lesson (counted from 1). A review belongs
 * to the lesson the learner has reached. */
export interface LessonPart {
  lesson: number
  kind: PartKind
}

/** The lessons in three chapters: the home row, the letters used most, and the rest. */
export const CHAPTERS = {
  homeRow: [1, 2, 3, 4, 5],
  frequent: [6, 7, 8, 9, 10],
  remaining: [11, 12, 13, 14, 15],
} as const

const FIRST_LESSON_WITH_WORDS = 2

export const newKeysOf = (lesson: number): string[] => [...(LESSON_KEYS[lesson - 1] ?? '')]

/** Every key learned by the end of a lesson. */
export const keysLearnedBy = (lesson: number): string[] =>
  LESSON_KEYS.slice(0, lesson).flatMap((keys) => [...keys])

export const partsOf = (lesson: number): LessonPart[] => [
  { lesson, kind: 'keys' },
  ...(lesson >= FIRST_LESSON_WITH_WORDS ? [{ lesson, kind: 'words' } as const] : []),
]

/** Every part of the path so far, in the order they are learned. */
export const LESSON_PARTS: readonly LessonPart[] = LESSON_KEYS.flatMap((_, index) =>
  partsOf(index + 1),
)

export const partId = (part: LessonPart): string => `${part.lesson}-${part.kind}`
