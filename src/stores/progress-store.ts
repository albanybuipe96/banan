/** How far the learner is: which parts are mastered and open, and which comes next. */
import { defineStore } from 'pinia'
import type { KeyTotals } from '../../shared/learning'
import { useLearningStore } from './learning-store'
import { localDay } from '@/domain/dates'
import { weakKeysOf } from '@/domain/drills/weak-keys'
import {
  isOptional,
  KEY_PARTS,
  keysLearnedBy,
  LAST_LESSON,
  LESSON_PARTS,
  partId,
  TASHKEEL_PARTS,
  type LessonPart,
} from '@/domain/path/lessons'
import { attemptsOf, currentPart, isMastered, isOpen, passesOf } from '@/domain/path/mastery'
import type { Attempts } from '@/domain/path/mastery'
import type { TypingResult } from '@/domain/typing/results'

/** The path a part belongs to: the main one, or the tashkīl branch. */
const pathOf = (part: LessonPart) => (isOptional(part) ? TASHKEEL_PARTS : LESSON_PARTS)

export const useProgressStore = defineStore('progress', {
  getters: {
    parts: (): readonly LessonPart[] => LESSON_PARTS,
    attempts(): Attempts {
      const learning = useLearningStore()
      return attemptsOf(learning.data.attempts, learning.learnerId)
    },
    hasPractised(): boolean {
      return Object.keys(this.attempts).length > 0
    },
    current(): LessonPart | null {
      return currentPart(this.parts, this.attempts)
    },
    isMastered(): (part: LessonPart) => boolean {
      return (part) => isMastered(part, this.attempts)
    },
    isOpen(): (part: LessonPart) => boolean {
      // the branch waits for every key of the main path
      const isBranchOpen = currentPart(KEY_PARTS, this.attempts) === null
      return (part) =>
        (!isOptional(part) || isBranchOpen) && isOpen(part, pathOf(part), this.attempts)
    },
    passes(): (part: LessonPart) => number {
      return (part) => passesOf(part, this.attempts)
    },
    /** The letters to take care of, worst first; none when all goes well. */
    weakKeys(): string[] {
      const { data, learnerId } = useLearningStore()
      return weakKeysOf(data.keyDays, learnerId, keysLearnedBy(this.lessonReached), new Date())
    },
    lessonReached(): number {
      return this.current?.lesson ?? LAST_LESSON
    },
    /** The part that follows this one, or null after the last. */
    after(): (part: LessonPart) => LessonPart | null {
      return (part) => {
        const path = pathOf(part)
        return path[path.findIndex((other) => partId(other) === partId(part)) + 1] ?? null
      }
    },
    /** How many parts this learner has mastered. */
    masteredCount(): number {
      return this.parts.filter((part) => this.isMastered(part)).length
    },
    /** How many parts a learner has mastered, for the list of learners. */
    masteredBy(): (learnerId: string) => number {
      return (learnerId) => {
        const attempts = attemptsOf(useLearningStore().data.attempts, learnerId)
        return this.parts.filter((part) => isMastered(part, attempts)).length
      }
    },
  },
  actions: {
    async record(
      part: LessonPart,
      result: TypingResult,
      keys: Readonly<Record<string, KeyTotals>>,
      now = new Date(),
    ) {
      const learning = useLearningStore()
      const learnerId = learning.learnerId
      if (learnerId === null) return
      const day = localDay(now)
      await learning.recordPractice({
        attempt: { learnerId, part: partId(part), ...result, at: now.toISOString() },
        keys: Object.entries(keys).map(([character, totals]) => ({
          learnerId,
          character,
          day,
          ...totals,
        })),
      })
    },
  },
})
