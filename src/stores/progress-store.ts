/** How far the learner is: which parts are mastered and open, and which comes next. */
import { defineStore } from 'pinia'
import type { KeyTotals } from '../../shared/learning'
import { useLearningStore } from './learning-store'
import { HOME_ROW_WORDS } from '@/content/words/home-row'
import { localDay } from '@/domain/dates'
import { partId, partsInOrder, type LessonPart } from '@/domain/path/lessons'
import { attemptsOf, currentPart, isMastered, isOpen, passesOf } from '@/domain/path/mastery'
import type { Attempts } from '@/domain/path/mastery'
import type { TypingResult } from '@/domain/typing/results'

/** The lessons that have their words so far. */
export const LESSONS_READY = Math.max(...Object.keys(HOME_ROW_WORDS).map(Number))

export const useProgressStore = defineStore('progress', {
  getters: {
    parts: (): LessonPart[] => partsInOrder(LESSONS_READY),
    attempts(): Attempts {
      const learning = useLearningStore()
      return attemptsOf(learning.data.attempts, learning.learnerId)
    },
    current(): LessonPart | null {
      return currentPart(this.parts, this.attempts)
    },
    isMastered(): (part: LessonPart) => boolean {
      return (part) => isMastered(part, this.attempts)
    },
    isOpen(): (part: LessonPart) => boolean {
      return (part) => isOpen(part, this.parts, this.attempts)
    },
    passes(): (part: LessonPart) => number {
      return (part) => passesOf(part, this.attempts)
    },
    /** The part that follows this one, or null after the last. */
    after(): (part: LessonPart) => LessonPart | null {
      const ids = this.parts.map(partId)
      return (part) => this.parts[ids.indexOf(partId(part)) + 1] ?? null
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
