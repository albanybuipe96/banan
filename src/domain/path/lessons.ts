/**
 * The lessons. Stages 1 to 3 (lessons 1 to 25) teach keys: the new keys of each, in the order of docs/PLAN.md. First the
 * letters (the home row, then those that open the most words), then hamza, the taṭwīl,
 * punctuation and digits. Each lesson drills its keys, then uses them in words or phrases, once
 * there are enough letters for words. Stages 4 to 6 (lessons 26 to 35) teach no key: they are typed
 * from whole texts (`content/texts/`), and are practised in one part each.
 *
 * Attempts are saved under a lesson's number: never renumber these, only add at the end.
 */
export type TextTopic = 'sentences' | 'paragraphs' | 'essays'
export type LessonTopic =
  TextTopic | 'letters' | 'hamza' | 'tatweel' | 'punctuation' | 'digits' | 'tashkeel'

interface Lesson {
  topic: LessonTopic
  keys: readonly string[]
}

const lessonsOf = (topic: LessonTopic, ...keys: string[]): Lesson[] =>
  keys.map((some) => ({ topic, keys: [...some] }))

const textLessons = (topic: TextTopic, count: number): Lesson[] =>
  Array.from({ length: count }, () => ({ topic, keys: [] }))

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
  // everyday, wisdom, proverbs, the Salaf, aḥādīth
  ...textLessons('sentences', 5),
  // adab, knowledge, the Prophet's way
  ...textLessons('paragraphs', 3),
  // stories, lives
  ...textLessons('essays', 2),
]

/** `review` is practice for weak keys: beside the path, never needed to go on. */
export type PartKind = 'keys' | 'words' | 'review' | TextTopic | 'own' | 'placement'

/** One thing to practise: the keys, or the words, of a lesson (counted from 1). A review belongs
 * to the lesson the learner has reached; the learner's own texts to none (`ownPart`). */
export interface LessonPart {
  lesson: number
  kind: PartKind
  /** Which of the learner's own texts. */
  textId?: string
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
  sentences: [26, 27, 28, 29, 30],
  paragraphs: [31, 32, 33],
  essays: [34, 35],
} as const

export type Chapter = keyof typeof CHAPTERS

/** The path in two pages: all of it at once would be too small to read. */
export const PATH_PAGES = {
  keys: ['homeRow', 'frequent', 'remaining', 'hamza', 'firstSigns', 'signs', 'tashkeel'],
  texts: ['sentences', 'paragraphs', 'essays'],
} as const satisfies Record<string, readonly Chapter[]>

export type PathPage = keyof typeof PATH_PAGES

const FIRST_LESSON_WITH_WORDS = 2

export const topicOf = (lesson: number): LessonTopic => LESSONS[lesson - 1]!.topic
export const newKeysOf = (lesson: number): readonly string[] => LESSONS[lesson - 1]?.keys ?? []

const TEXT_TOPICS: readonly LessonTopic[] = ['sentences', 'paragraphs', 'essays']

/** Whether a kind of part is a whole text: there mistakes stay, and are corrected. */
export const isText = (kind: PartKind): kind is TextTopic | 'own' =>
  kind === 'own' || TEXT_TOPICS.includes(kind as LessonTopic)

/** The page of the path that a part is on. */
export const pageOf = (part: LessonPart): PathPage => (isText(part.kind) ? 'texts' : 'keys')

/**
 * Every key learned by the end of a lesson. The tashkīl is a branch, so the lessons after it don't
 * count on it.
 */
export function keysLearnedBy(lesson: number): string[] {
  const isAfterBranch = lesson > 0 && isText(LESSONS[lesson - 1]!.topic as PartKind)
  return LESSONS.slice(0, lesson)
    .filter(({ topic }) => !isAfterBranch || topic !== 'tashkeel')
    .flatMap(({ keys }) => keys)
}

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

export function partsOf(lesson: number): LessonPart[] {
  const topic = topicOf(lesson) as PartKind
  if (isText(topic)) return [{ lesson, kind: topic }]
  const keys = { lesson, kind: 'keys' } as const
  return lesson >= FIRST_LESSON_WITH_WORDS ? [keys, { lesson, kind: 'words' }] : [keys]
}

const partsWhere = (isWanted: (lesson: Lesson) => boolean): LessonPart[] =>
  LESSONS.flatMap((lesson, index) => (isWanted(lesson) ? partsOf(index + 1) : []))

/** Every part of the main path, in the order they are learned. */
export const LESSON_PARTS: readonly LessonPart[] = partsWhere(({ topic }) => topic !== 'tashkeel')
/** What the tashkīl waits for: every key of the main path. */
export const KEY_PARTS: readonly LessonPart[] = LESSON_PARTS.filter(({ kind }) => !isText(kind))
/** The tashkīl: a branch for those who want it, open once every key of the main path is mastered. */
export const TASHKEEL_PARTS: readonly LessonPart[] = partsWhere(({ topic }) => topic === 'tashkeel')

export const isOptional = (part: LessonPart): boolean => topicOf(part.lesson) === 'tashkeel'

export const LAST_LESSON = LESSON_PARTS.at(-1)!.lesson

/** One of the learner's own texts: beside the path, for one who may use every key. */
export const ownPart = (textId: string): LessonPart => ({
  lesson: LAST_LESSON,
  kind: 'own',
  textId,
})
export const EVERY_KEY: readonly string[] = LESSONS.flatMap(({ keys }) => keys)

/** The placement test: it asks for every key. */
export const PLACEMENT_PART: LessonPart = { lesson: LAST_LESSON, kind: 'placement' }

export function partId({ lesson, kind, textId }: LessonPart): string {
  if (kind === 'placement') return kind
  return kind === 'own' ? `own-${textId}` : `${lesson}-${kind}`
}
