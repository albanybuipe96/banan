/**
 * What the learner has done. Kept only while the app is open, until saving arrives (piece 4);
 * so for now every part can be opened, and the one to do next is only marked.
 */
import { defineStore } from 'pinia'
import { HOME_ROW_WORDS } from '@/content/words/home-row'
import { partId, partsInOrder, type LessonPart } from '@/domain/path/lessons'
import { currentPart, isMastered, passesOf, type Attempts } from '@/domain/path/mastery'
import type { TypingResult } from '@/domain/typing/results'

/** The lessons that have their words so far. */
export const LESSONS_READY = Math.max(...Object.keys(HOME_ROW_WORDS).map(Number))

export const useProgressStore = defineStore('progress', {
  state: () => ({ attempts: {} as Attempts }),
  getters: {
    parts: (): LessonPart[] => partsInOrder(LESSONS_READY),
    current(): LessonPart | null {
      return currentPart(this.parts, this.attempts)
    },
    isMastered: (state) => (part: LessonPart) => isMastered(part, state.attempts),
    passes: (state) => (part: LessonPart) => passesOf(part, state.attempts),
    /** The part that follows this one, or null after the last. */
    after(): (part: LessonPart) => LessonPart | null {
      const ids = this.parts.map(partId)
      return (part) => this.parts[ids.indexOf(partId(part)) + 1] ?? null
    },
  },
  actions: {
    record(part: LessonPart, result: TypingResult) {
      const id = partId(part)
      this.attempts = { ...this.attempts, [id]: [...(this.attempts[id] ?? []), result] }
    },
  },
})
