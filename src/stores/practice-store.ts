/** The practice under way: its lines, the one being typed, and the result at the end. */
import { defineStore } from 'pinia'
import { useLearningStore } from './learning-store'
import { useProgressStore } from './progress-store'
import { useTextsStore } from './texts-store'
import { TEXTS_BY_LESSON } from '@/content/texts/texts-by-lesson'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { buildDrill } from '@/domain/drills/build-drill'
import { seededRandom } from '@/domain/drills/random'
import { textPractice, type Passage } from '@/domain/drills/text-practice'
import { pageLengthFor } from '@/domain/text-size'
import { charactersOf, pressFor } from '@/domain/layouts/layouts'
import type { KeyPress } from '@/domain/layouts/types'
import { isText, partId, PLACEMENT_PART, type LessonPart } from '@/domain/path/lessons'
import { placeFrom, stoppedAt } from '@/domain/placement/placement'
import { PLACEMENT_STEPS, placementLines } from '@/domain/placement/placement-lines'
import { eraseLast, hasMistakes, typeOn } from '@/domain/typing/correcting'
import { keyTotalsOf, resultOf, weakestKeys, type TypingResult } from '@/domain/typing/results'
import {
  isFinished,
  startSession,
  typeCharacters,
  type TypingSession,
} from '@/domain/typing/session'
import { started, STOPPED, stopped, type Stopwatch } from '@/domain/typing/stopwatch'

const WEAK_KEYS_SHOWN = 3
/** The first lesson of whole texts. */
const FIRST_TEXT = 26
export const BACKSPACE: KeyPress = { code: 'Backspace', shift: false, option: false }

interface Practice {
  /** What is being practised; null on the lessons page. */
  part: LessonPart | null
  lines: string[]
  /** Where each line comes from; empty for drills. */
  sources: string[]
  /** Where in a text of the learner's own it started (`OwnText.place`). */
  place: number
  /** One session a line, the last one under way. */
  sessions: TypingSession[]
  /** The key just pressed by mistake, until the next press. */
  wrongCode: string | null
  watch: Stopwatch
  /** Stopped by the learner: the keys wait too. */
  isPaused: boolean
  /** Set when the last line is finished. */
  result: TypingResult | null
}

const nothing = (): Practice => ({
  part: null,
  lines: [],
  sources: [],
  place: 0,
  sessions: [],
  wrongCode: null,
  watch: STOPPED,
  isPaused: false,
  result: null,
})

const isLong = ({ kind }: LessonPart) => kind === 'essays' || kind === 'own'

const keptId = (part: LessonPart) => `${useLearningStore().learnerId} ${partId(part)}`

/** Whether a line is typed as a whole text is: there mistakes stay, and are corrected. */
function keepsMistakes({ kind }: LessonPart, line: number): boolean {
  return isText(kind) || (kind === 'placement' && PLACEMENT_STEPS[line]!.from >= FIRST_TEXT)
}

const pageLength = () => pageLengthFor(useLearningStore().choices.textSize)

function linesOf(part: LessonPart, seed: number): Passage[] {
  const progress = useProgressStore()
  if (part.kind === 'placement') {
    const lines = placementLines(WORDS_BY_LESSON, TEXTS_BY_LESSON, seededRandom(seed))
    return lines.map((text) => ({ text, source: '' }))
  }
  if (part.kind === 'own') {
    const { byId, sittingOf } = useTextsStore()
    const source = byId(part.textId)?.title ?? ''
    return (sittingOf(part.textId)?.pages ?? []).map((text) => ({ text, source }))
  }
  if (isText(part.kind)) {
    const done = progress.attempts[partId(part)]?.length ?? 0
    return textPractice(part.kind, TEXTS_BY_LESSON[part.lesson]!, done, pageLength())
  }
  const material = { words: WORDS_BY_LESSON, weakKeys: progress.weakKeys }
  return buildDrill(part, material, seededRandom(seed)).map((text) => ({ text, source: '' }))
}

/** A session set down for a while: the time away isn't typing. */
const rested = (session: TypingSession): TypingSession => ({ ...session, lastPressAt: null })

const typeAs = (session: TypingSession, typed: string, now: number): TypingSession =>
  (session.mistakes ? typeOn : typeCharacters)(session, typed, now)

export const usePracticeStore = defineStore('practice', {
  state: () => ({
    ...nothing(),
    /**
     * Essays and own texts left before their end, by learner and part, to go on with. They are kept while the app
     * is open.
     */
    kept: {} as Record<string, Practice>,
  }),
  getters: {
    session: (state): TypingSession | null => state.sessions.at(-1) ?? null,
    nextLine: (state): string | null => state.lines[state.sessions.length] ?? null,
    nextCharacter(): string | null {
      return this.session?.characters[this.session.position] ?? null
    },
    /** Whether there is a mistake to go back to. */
    isWrong(): boolean {
      return this.session !== null && hasMistakes(this.session)
    },
    source: (state): string => state.sources[state.sessions.length - 1] ?? '',
    nextPress(): KeyPress | null {
      if (this.isWrong) return BACKSPACE
      if (this.nextCharacter === null) return null
      return pressFor(useLearningStore().layout, this.nextCharacter)
    },
    resultSoFar: (state): TypingResult => resultOf(state.sessions),
    isKept:
      (state) =>
      (part: LessonPart): boolean =>
        keptId(part) in state.kept,
    /** Where the placement test puts the learner, by what was typed so far. */
    lessonToStart: (state): number => placeFrom(state.sessions),
    weakKeys: (state): string[] => weakestKeys(keyTotalsOf(state.sessions), WEAK_KEYS_SHOWN),
  },
  actions: {
    start(part: LessonPart, seed: number = Date.now()) {
      const kept = this.kept[keptId(part)]
      if (kept) {
        delete this.kept[keptId(part)]
        this.replaceWith(kept)
        return
      }
      const passages = linesOf(part, seed)
      if (!passages.length) return
      const lines = passages.map(({ text }) => text)
      const sources = passages.map(({ source }) => source)
      const sessions = [startSession(lines[0]!, keepsMistakes(part, 0))]
      const place = useTextsStore().byId(part.textId)?.place ?? 0
      this.replaceWith({ ...nothing(), part, lines, sources, place, sessions })
    },

    /** Practice for the weak keys, if there are any. */
    review(seed?: number) {
      const progress = useProgressStore()
      if (progress.weakKeys.length)
        this.start({ lesson: progress.lessonReached, kind: 'review' }, seed)
    },

    /** Returns whether the key means anything to practice (so the browser needn't act on it). */
    press(press: KeyPress, now: number): boolean {
      const session = this.session
      if (!session || this.result) return false
      const typed = charactersOf(useLearningStore().layout, press)
      const isErasing = press.code === 'Backspace' && session.mistakes !== null
      if (typed === null && !isErasing) return false
      // while it is paused a key does nothing here, nor anywhere else
      if (this.isPaused) return true
      this.watch = started(this.watch, now)
      const after = isErasing ? eraseLast(session, now) : typeAs(session, typed!, now)
      this.wrongCode = after.wrongPresses > session.wrongPresses ? press.code : null
      this.sessions = [...this.sessions.slice(0, -1), after]
      if (isFinished(after)) this.finishLine(now)
      return true
    },

    finishLine(now: number) {
      const count = this.sessions.length
      const isPlaced =
        this.part!.kind === 'placement' && stoppedAt(count - 1, this.session!) !== null
      if (this.nextLine !== null && !isPlaced) {
        const next = startSession(this.nextLine, keepsMistakes(this.part!, count))
        this.sessions = [...this.sessions, next]
        return
      }
      this.finish(now)
    },

    finish(now: number) {
      this.watch = stopped(this.watch, now)
      this.result = resultOf(this.sessions)
      void useProgressStore().record(this.part!, this.result, keyTotalsOf(this.sessions))
      void useTextsStore().typed(this.part!.textId, this.place)
    },

    startPlacement(seed?: number) {
      this.leave()
      this.start(PLACEMENT_PART, seed)
    },

    /** The learner knows no more; what was typed is enough to go by. */
    endPlacement(now = performance.now()) {
      if (this.sessions[0]?.position) this.finish(now)
      else this.leave()
    },

    /** Nothing to pause before the first key, or after the last. */
    pause(now: number) {
      if (this.watch.since === null) return
      this.watch = stopped(this.watch, now)
      this.sessions = this.sessions.map(rested)
      this.isPaused = true
    },

    resume(now: number) {
      if (!this.isPaused) return
      this.isPaused = false
      this.watch = started(this.watch, now)
    },

    /** The same text from its beginning. */
    restart() {
      const { part, lines, sources, place } = this
      if (!part) return
      const sessions = [startSession(lines[0]!, keepsMistakes(part, 0))]
      this.replaceWith({ ...nothing(), part, lines, sources, place, sessions })
    },

    /**
     * Never `$patch` with an object here: it writes the new part's fields into the old part, which
     * is the path's own, and so changes the path.
     */
    replaceWith(state: Practice) {
      this.$patch((current) => void Object.assign(current, state))
    },

    /** A text set down for later is let go. */
    forget(part: LessonPart) {
      delete this.kept[keptId(part)]
    },

    /** Back to the path. A long text takes a while, so one left before its end is kept. */
    leave(now = performance.now()) {
      const { part, lines, sources, place, sessions, result } = this
      const isBegun = sessions.some((session) => session.position > 0)
      if (part && isLong(part) && !result && isBegun) {
        this.kept[keptId(part)] = {
          ...nothing(),
          ...{ part, lines, sources, place },
          sessions: sessions.map(rested),
          watch: stopped(this.watch, now),
        }
      }
      this.replaceWith(nothing())
    },
  },
})
