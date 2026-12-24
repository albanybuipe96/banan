/** The practice under way: its lines, the one being typed, and the result at the end. */
import { defineStore } from 'pinia'
import { useLearningStore } from './learning-store'
import { useProgressStore } from './progress-store'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { buildDrill } from '@/domain/drills/build-drill'
import { seededRandom } from '@/domain/drills/random'
import { charactersOf, pressFor } from '@/domain/layouts/layouts'
import type { KeyPress } from '@/domain/layouts/types'
import type { LessonPart } from '@/domain/path/lessons'
import { keyTotalsOf, resultOf, weakestKeys, type TypingResult } from '@/domain/typing/results'
import {
  isFinished,
  startSession,
  typeCharacters,
  type TypingSession,
} from '@/domain/typing/session'

const WEAK_KEYS_SHOWN = 3

interface PracticeState {
  /** What is being practised; null on the lessons page. */
  part: LessonPart | null
  lines: string[]
  /** One session a line, the last one under way. */
  sessions: TypingSession[]
  /** The key just pressed by mistake, until the next press. */
  wrongCode: string | null
  /** Set when the last line is finished. */
  result: TypingResult | null
}

const nothing = (): PracticeState => ({
  part: null,
  lines: [],
  sessions: [],
  wrongCode: null,
  result: null,
})

export const usePracticeStore = defineStore('practice', {
  state: nothing,
  getters: {
    session: (state): TypingSession | null => state.sessions.at(-1) ?? null,
    nextLine: (state): string | null => state.lines[state.sessions.length] ?? null,
    nextCharacter(): string | null {
      return this.session?.characters[this.session.position] ?? null
    },
    nextPress(): KeyPress | null {
      if (this.nextCharacter === null) return null
      return pressFor(useLearningStore().layout, this.nextCharacter)
    },
    resultSoFar: (state): TypingResult => resultOf(state.sessions),
    weakKeys: (state): string[] => weakestKeys(keyTotalsOf(state.sessions), WEAK_KEYS_SHOWN),
  },
  actions: {
    start(part: LessonPart, seed: number = Date.now()) {
      const material = { words: WORDS_BY_LESSON, weakKeys: useProgressStore().weakKeys }
      const lines = buildDrill(part, material, seededRandom(seed))
      this.replaceWith({ ...nothing(), part, lines, sessions: [startSession(lines[0]!)] })
    },

    /** Practice for the weak keys, if there are any. */
    review(seed?: number) {
      const progress = useProgressStore()
      if (progress.weakKeys.length)
        this.start({ lesson: progress.lessonReached, kind: 'review' }, seed)
    },

    /** Returns whether the key means anything to practice (so the browser needn't act on it). */
    press(press: KeyPress, now: number): boolean {
      const typed = charactersOf(useLearningStore().layout, press)
      const session = this.session
      if (typed === null || !session || this.result) return false
      const after = typeCharacters(session, typed, now)
      this.wrongCode = after.wrongPresses > session.wrongPresses ? press.code : null
      this.sessions = [...this.sessions.slice(0, -1), after]
      if (isFinished(after)) this.finishLine()
      return true
    },

    finishLine() {
      if (this.nextLine !== null) {
        this.sessions = [...this.sessions, startSession(this.nextLine)]
        return
      }
      this.result = resultOf(this.sessions)
      void useProgressStore().record(this.part!, this.result, keyTotalsOf(this.sessions))
    },

    /**
     * Never `$patch` with an object here: it writes the new part's fields into the old part, which
     * is the path's own, and so changes the path.
     */
    replaceWith(state: PracticeState) {
      this.$patch((current) => void Object.assign(current, state))
    },

    leave() {
      this.replaceWith(nothing())
    },
  },
})
