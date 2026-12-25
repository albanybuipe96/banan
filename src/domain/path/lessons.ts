/**
 * The lessons of stages 1 to 3: the new keys of each, in the order of docs/PLAN.md. First the
 * letters (the home row, then those that open the most words), then hamza, the taṭwīl,
 * punctuation and digits. Each lesson drills its keys, then uses them in words or phrases, once
 * there are enough letters for words.
 *
 * Attempts are saved under a lesson's number: never renumber these, only add at the end.
 */
export type LessonTopic = 'letters' | 'hamza' | 'tatweel' | 'punctuation' | 'digits' | 'tashkeel'

interface Lesson {
  topic: LessonTopic
  keys: readonly string[]
}

const lessonsOf = (topic: LessonTopic, ...keys: string[]): Lesson[] =>
  keys.map((some) => ({ topic, keys: [...some] }))

export const LESSONS: readonly Lesson[] = [
  ...lessonsOf('letters', 'بت', 'ال', 'ين', 'سم', 'شك'),
  ...lessonsOf('letters', 'عف', 'هق', 'ور', 'دة', 'حج'),
  ...lessonsOf('letters', 'خى', 'غث', 'صض', 'ذز', 'طظ'),
  ...lessonsOf('hamza', 'أإ', 'آء', 'ئؤ'),
  ...lessonsOf('tatweel', 'ـ'),
  ...lessonsOf('punctuation', '،.', '؟؛:'),
  ...lessonsOf('digits', '١٢٣٤٥', '٦٧٨٩٠'),
  // fatḥa, ḍamma, kasra, sukūn; then shadda and the three tanwīns
  ...lessonsOf('tashkeel', '\u064e\u064f\u0650\u0652', '\u0651\u064b\u064c\u064d'),
]

/** `review` is practice for weak keys: beside the path, never needed to go on. */
export type PartKind = 'keys' | 'words' | 'review'

/** One thing to practise: the keys, or the words, of a lesson (counted from 1). A review belongs
 * to the lesson the learner has reached. */
export interface LessonPart {
  lesson: number
  kind: PartKind
}

/**
 * The lessons as the path page shows them: in order, and in fives, for its rows have five places
 * (a chapter of three shares its row with one of two).
 */
export const CHAPTERS = {
  homeRow: [1, 2, 3, 4, 5],
  frequent: [6, 7, 8, 9, 10],
  remaining: [11, 12, 13, 14, 15],
  hamza: [16, 17, 18],
  firstSigns: [19, 20],
  signs: [21, 22, 23],
  tashkeel: [24, 25],
} as const

const FIRST_LESSON_WITH_WORDS = 2

export const topicOf = (lesson: number): LessonTopic => LESSONS[lesson - 1]!.topic
export const newKeysOf = (lesson: number): readonly string[] => LESSONS[lesson - 1]?.keys ?? []

/** Every key learned by the end of a lesson. */
export const keysLearnedBy = (lesson: number): string[] =>
  LESSONS.slice(0, lesson).flatMap(({ keys }) => keys)

const isLetters = ({ topic }: Lesson) => topic === 'letters' || topic === 'hamza'

/** Only the letters among them, hamza's forms included. */
export const lettersLearnedBy = (lesson: number): string[] =>
  LESSONS.slice(0, lesson)
    .filter(isLetters)
    .flatMap(({ keys }) => keys)

/** What a part is called: punctuation and digits are practised in phrases rather than words. */
export function textKind<Kind extends PartKind>(part: {
  lesson: number
  kind: Kind
}): Kind | 'phrases' {
  const isInPhrases = ['punctuation', 'digits'].includes(topicOf(part.lesson))
  return part.kind === 'words' && isInPhrases ? 'phrases' : part.kind
}

export const partsOf = (lesson: number): LessonPart[] => [
  { lesson, kind: 'keys' },
  ...(lesson >= FIRST_LESSON_WITH_WORDS ? [{ lesson, kind: 'words' } as const] : []),
]

const partsWhere = (isWanted: (lesson: Lesson) => boolean): LessonPart[] =>
  LESSONS.flatMap((lesson, index) => (isWanted(lesson) ? partsOf(index + 1) : []))

/** Every part of the path so far, in the order they are learned. */
export const LESSON_PARTS: readonly LessonPart[] = partsWhere(({ topic }) => topic !== 'tashkeel')
/** The tashkīl: a branch for those who want it, open once the path so far is mastered. */
export const TASHKEEL_PARTS: readonly LessonPart[] = partsWhere(({ topic }) => topic === 'tashkeel')

export const isOptional = (part: LessonPart): boolean => topicOf(part.lesson) === 'tashkeel'

export const LAST_LESSON = LESSON_PARTS.at(-1)!.lesson

export const partId = (part: LessonPart): string => `${part.lesson}-${part.kind}`
