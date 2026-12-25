/**
 * The reward for a lesson: a game made of its new keys and of all that was mastered before it, offered when
 * its last part is mastered and before the next lesson. The games take turns.
 *
 * Nothing about it is saved: what was practised and played tells whether one is waiting.
 */
import type { Attempt, GameId, GameScore } from '../../../shared/learning'
import { isMark } from '../arabic-marks'
import { buildDrill } from '../drills/build-drill'
import { shuffle, type Random } from '../drills/random'
import {
  isText,
  keysLearnedBy,
  LESSON_PARTS,
  newKeysOf,
  partId,
  partsOf,
  TASHKEEL_PARTS,
  topicOf,
  type LessonPart,
  type PartKind,
} from '../path/lessons'
import { attemptsOf, isMastered, type Terms } from '../path/mastery'

const TURNS: readonly GameId[] = ['rain', 'chain', 'race', 'memory']
export const rewardGame = (lesson: number): GameId => TURNS[(lesson - 1) % TURNS.length]!

const ALL_PARTS = [...LESSON_PARTS, ...TASHKEEL_PARTS]

/**
 * The part that finished a lesson, while its reward is waiting: it was the last thing practised, the lesson
 * was not mastered without it, and its game was not played since. Going on to the next lesson lets it go.
 */
export function rewardWaiting(
  attempts: readonly Attempt[],
  scores: readonly GameScore[],
  learnerId: string | null,
  terms: Terms,
): LessonPart | null {
  const own = attempts.filter((one) => one.learnerId === learnerId)
  const last = own.at(-1)
  const part = ALL_PARTS.find((one) => partId(one) === last?.part)
  if (!last || !part) return null
  const isDone = (some: readonly Attempt[]) => {
    const byPart = attemptsOf(some, learnerId)
    return partsOf(part.lesson).every((one) => isMastered(one, byPart, terms))
  }
  const isPlayed = scores.some(
    ({ learnerId: id, game, at }) =>
      id === learnerId && game === rewardGame(part.lesson) && at >= last.at,
  )
  return isDone(own) && !isDone(own.slice(0, -1)) && !isPlayed ? part : null
}

export interface RewardMaterial {
  /** Words, or phrases, by lesson. */
  words: Readonly<Record<number, readonly string[]>>
  /** The words of the lesson's own texts; none where it teaches keys. */
  texts: readonly (readonly string[])[]
}

const LONGEST = 10
/** With fewer words than this groups of letters are added, as in the lesson's first drill. */
const ENOUGH = 16
const DRILLS = 6
/** How often a word has one of the new keys. */
const NEW_SHARE = 0.7
const WORDS_A_LENGTH = 8
const FIRST_LENGTH = 4

const sizeOf = (word: string) => [...word].filter((one) => !isMark(one)).length

/** Words with a new key, and words without one, all of them only with keys the learner has. */
function bagsOf(lesson: number, { words, texts }: RewardMaterial, random: Random) {
  const learned = new Set(keysLearnedBy(lesson))
  const newKeys = newKeysOf(lesson)
  const isPlayable = (word: string) =>
    sizeOf(word) >= 2 && sizeOf(word) <= LONGEST && [...word].every((one) => learned.has(one))
  const pickFrom = (some: readonly string[]) => [
    ...new Set(some.flatMap((one) => one.split(' ')).filter(isPlayable)),
  ]
  const isMarks = topicOf(lesson) === 'tashkeel'
  const all = pickFrom(
    Object.entries(words)
      .filter(([of]) => Number(of) <= lesson && (isMarks || topicOf(Number(of)) !== 'tashkeel'))
      .flatMap(([, some]) => some),
  )
  if (isText(topicOf(lesson) as PartKind)) return { fresh: pickFrom(texts.flat()), known: all }
  const isNew = (word: string) => newKeys.some((key) => word.includes(key))
  const fresh = all.filter(isNew)
  if (fresh.length < ENOUGH) {
    const drill = () => buildDrill({ lesson, kind: 'keys' }, { words, weakKeys: [] }, random)
    const groups = pickFrom(Array.from({ length: DRILLS }, drill).flat()).filter(isNew)
    fresh.push(...shuffle(groups, random).slice(0, ENOUGH - fresh.length + 4))
  }
  return { fresh, known: all.filter((word) => !isNew(word)) }
}

/** Gives a word at a time; none comes again until all of its kind have come. */
function bag(words: readonly string[], random: Random) {
  let left: string[] = []
  return (longest: number, before: string | undefined): string => {
    if (!left.length) left = shuffle(words, random)
    const index = left.findIndex((word) => sizeOf(word) <= longest && word !== before)
    return left.splice(Math.max(index, 0), 1)[0]!
  }
}

/** The words of a lesson's reward, in the order they come; they get longer. */
export function rewardWords(
  lesson: number,
  material: RewardMaterial,
  count: number,
  random: Random,
): string[] {
  const { fresh, known } = bagsOf(lesson, material, random)
  const [newOne, knownOne] = [bag(fresh, random), bag(known, random)]
  const order: string[] = []
  while (order.length < count) {
    const next = !known.length || random() < NEW_SHARE ? newOne : knownOne
    order.push(next(FIRST_LENGTH + Math.floor(order.length / WORDS_A_LENGTH), order.at(-1)))
  }
  return order
}
