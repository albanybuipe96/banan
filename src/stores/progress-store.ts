/** How far the learner is: which parts are mastered and open, and which comes next. */
import { defineStore } from 'pinia'
import type { KeyTotals, Learner, MarksLevel } from '../../shared/learning'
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
import {
  attemptsOf,
  currentPart,
  isMastered,
  isOpen,
  marksFor,
  passesOf,
} from '@/domain/path/mastery'
import type { Attempts, Terms } from '@/domain/path/mastery'
import type { TypingResult } from '@/domain/typing/results'

/** The path a part belongs to: the main one, or the tashkīl branch. */
const pathOf = (part: LessonPart) => (isOptional(part) ? TASHKEEL_PARTS : LESSON_PARTS)

const termsOf = (learner: Learner | null | undefined): Terms => ({
  startsAt: learner?.startsAt ?? 1,
  marks: marksFor(learner?.choices.marks ?? 'usual'),
})

export const useProgressStore = defineStore('progress', {
  getters: {
    parts: (): readonly LessonPart[] => LESSON_PARTS,
    attempts(): Attempts {
      const learning = useLearningStore()
      return attemptsOf(learning.data.attempts, learning.learnerId)
    },
    startsAt: (): number => useLearningStore().learner?.startsAt ?? 1,
    /** What this learner's attempts are judged by. */
    terms(): Terms {
      return termsOf(useLearningStore().learner)
    },
    hasPractised(): boolean {
      return Object.keys(this.attempts).length > 0
    },
    current(): LessonPart | null {
      return currentPart(this.parts, this.attempts, this.terms)
    },
    isMastered(): (part: LessonPart) => boolean {
      return (part) => isMastered(part, this.attempts, this.terms)
    },
    isOpen(): (part: LessonPart) => boolean {
      // the branch waits for every key of the main path
      const isBranchOpen = currentPart(KEY_PARTS, this.attempts, this.terms) === null
      return (part) =>
        (!isOptional(part) || isBranchOpen) && isOpen(part, pathOf(part), this.attempts, this.terms)
    },
    passes(): (part: LessonPart) => number {
      return (part) => passesOf(part, this.attempts, this.terms)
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
        const { data, learners } = useLearningStore()
        const attempts = attemptsOf(data.attempts, learnerId)
        const terms = termsOf(learners.find(({ id }) => id === learnerId))
        return this.parts.filter((part) => isMastered(part, attempts, terms)).length
      }
    },
  },
  actions: {
    /** Other marks, for what is to come: what was already reached stays open. */
    async setMarks(marks: MarksLevel) {
      const { learner, choices, changeLearner } = useLearningStore()
      if (!learner) return
      const reached = this.current?.lesson ?? LAST_LESSON + 1
      const startsAt = Math.max(learner.startsAt, reached)
      await changeLearner(learner.id, { choices: { ...choices, marks }, startsAt })
    },

    /** Takes the place the test found. A place once reached is never lost by a worse day. */
    async startFrom(lesson: number) {
      const { learner, changeLearner } = useLearningStore()
      if (learner && lesson > learner.startsAt)
        await changeLearner(learner.id, { startsAt: lesson })
    },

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
