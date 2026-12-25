/** The learner's own texts: adding, changing and practising them. They are saved with the learner. */
import { defineStore } from 'pinia'
import { plain, useLearningStore } from './learning-store'
import { usePracticeStore } from './practice-store'
import type { OwnText } from '../../shared/learning'
import { withoutText, withText } from '@/domain/learners/change-saved'
import { pressFor } from '@/domain/layouts/layouts'
import { sittingFrom, type Sitting } from '@/domain/own-texts/sitting'
import {
  leftOut,
  titleFrom,
  wordsOf,
  wordsToType,
  type CanType,
} from '@/domain/own-texts/text-to-type'
import { pageLengthFor } from '@/domain/text-size'
import { ownPart } from '@/domain/path/lessons'

/** A book's chapter and more. Browsers keep only a few million characters for everything. */
export const LONGEST_TEXT = 100_000

export type TextProblem = 'empty' | 'tooLong'

export const useTextsStore = defineStore('texts', {
  getters: {
    /** The last added first. */
    texts(): OwnText[] {
      const { data, learnerId } = useLearningStore()
      return data.texts.filter((text) => text.learnerId === learnerId).reverse()
    },
    canType(): CanType {
      const { layout } = useLearningStore()
      return (character) => pressFor(layout, character) !== null
    },
    byId(): (id: string | undefined) => OwnText | null {
      return (id) => this.texts.find((text) => text.id === id) ?? null
    },
    /** What is typed next of a text. */
    sittingOf(): (id: string | undefined) => Sitting | null {
      return (id) => {
        const own = this.byId(id)
        if (!own) return null
        const words = wordsToType(own.text, own.withMarks, this.canType)
        return sittingFrom(words, own.place, pageLengthFor(useLearningStore().choices.textSize))
      }
    },
    isFinished: () => (text: OwnText) => text.place >= wordsOf(text.text).length,
    leftOut(): (text: string) => string[] {
      return (text) => leftOut(text, this.canType)
    },
  },
  actions: {
    problemWith(text: string): TextProblem | null {
      if (text.length > LONGEST_TEXT) return 'tooLong'
      return sittingFrom(wordsToType(text, false, this.canType), 0) ? null : 'empty'
    },

    async add(title: string, text: string, now = new Date()) {
      const { learnerId } = useLearningStore()
      if (learnerId === null) return
      await this.save({
        id: `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        learnerId,
        title: title.trim() || titleFrom(text),
        text: text.trim(),
        withMarks: false,
        place: 0,
        createdAt: now.toISOString(),
      })
    },

    async change(id: string, changes: Partial<Pick<OwnText, 'title' | 'text' | 'withMarks'>>) {
      const before = this.byId(id)
      if (!before) return
      const text = changes.text?.trim() ?? before.text
      const title = (changes.title ?? before.title).trim() || titleFrom(text)
      const place = text === before.text ? before.place : 0
      // what was left in the middle is of the text as it was
      if (changes.text !== undefined || changes.withMarks !== undefined) this.forgetPractice(id)
      await this.save({ ...before, ...changes, text, title, place })
    },

    /**
     * A sitting that started `from` this place was typed to its end. One typed again after its result (`restart`) is no longer the
     * next one, and doesn't move the place.
     */
    async typed(id: string | undefined, from: number) {
      const text = this.byId(id)
      const sitting = this.sittingOf(id)
      if (!text || !sitting || text.place !== from) return
      await this.save({ ...text, place: sitting.next })
    },

    async save(text: OwnText) {
      const learning = useLearningStore()
      learning.data = withText(learning.data, text)
      await learning.save((to) => to.saveText(plain(text)))
    },

    async remove(id: string) {
      const learning = useLearningStore()
      this.forgetPractice(id)
      learning.data = withoutText(learning.data, id)
      await learning.save((to) => to.removeText(id))
    },

    /** Leaves the text's practice, under way or set down. */
    forgetPractice(id: string) {
      const practice = usePracticeStore()
      if (practice.part?.textId === id) practice.leave()
      practice.forget(ownPart(id))
    },

    practise(id: string) {
      const practice = usePracticeStore()
      // an essay under way is set down first, not lost
      practice.leave()
      practice.start(ownPart(id))
    },
  },
})
