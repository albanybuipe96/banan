/**
 * The learners and what they have done, as saved. Every change is shown at once and saved at
 * once; if saving fails, `notSaved` says so and the app goes on.
 */
import { defineStore } from 'pinia'
import { DEFAULT_GAMES, type GamesTuning } from '../../shared/game-tuning'
import {
  DEFAULT_BACKGROUND,
  DEFAULT_CHOICES,
  DEFAULT_FONTS,
  DEFAULT_KEYBOARD_LOOK,
  DEFAULT_SOUNDS,
  nothingSaved,
  type BackgroundId,
  type Choices,
  type FinishedPractice,
  type Fonts,
  type KeyboardLook,
  type LayoutId,
  type Learner,
  type LearningData,
  type Sounds,
} from '../../shared/learning'
import { withLearner, withoutLearner, withPractice } from '@/domain/learners/change-saved'
import { LAYOUTS } from '@/domain/layouts/layouts'
import type { KeyboardLayout } from '@/domain/layouts/types'
import type { LearningStorage } from '@/storage/learning-storage'

let storage: LearningStorage | null = null

/**
 * A copy without Vue's wrappers, which what is read from the store carries: Electron refuses to send
 * them to its other half, and nothing would be saved.
 */
export const plain = <T>(data: T): T => JSON.parse(JSON.stringify(data)) as T

/** Unique enough on one computer, and it works on pages that may not use `crypto.randomUUID`. */
const newId = (now: Date) => `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2)}`

export const useLearningStore = defineStore('learning', {
  state: () => ({
    data: nothingSaved() as LearningData,
    /** Who is learning now; null while choosing. */
    learnerId: null as string | null,
    notSaved: false,
  }),
  getters: {
    learners: (state): Learner[] => state.data.learners,
    learner: (state): Learner | null =>
      state.data.learners.find(({ id }) => id === state.learnerId) ?? null,
    keyboardLook(): KeyboardLook {
      return this.learner?.keyboard ?? DEFAULT_KEYBOARD_LOOK
    },
    fonts(): Fonts {
      return this.learner?.fonts ?? DEFAULT_FONTS
    },
    sounds(): Sounds {
      return this.learner?.sounds ?? DEFAULT_SOUNDS
    },
    background(): BackgroundId {
      return this.learner?.background ?? DEFAULT_BACKGROUND
    },
    games(): GamesTuning {
      return this.learner?.games ?? DEFAULT_GAMES
    },
    choices(): Choices {
      if (this.learner) return this.learner.choices
      // the list of learners is in the look and language of the one who was here last
      const last = this.learners.find(({ id }) => id === this.data.lastLearnerId)
      return last?.choices ?? DEFAULT_CHOICES
    },
    layout(): KeyboardLayout {
      return LAYOUTS[this.learner?.layout ?? 'mac']
    },
  },
  actions: {
    /** Reads what is saved. A learner alone on the computer goes straight to the lessons. */
    async start(chosen: LearningStorage) {
      storage = chosen
      try {
        this.data = await chosen.load()
      } catch {
        this.notSaved = true
      }
      this.learnerId = this.learners.length === 1 ? this.learners[0]!.id : null
    },

    async save(work: (storage: LearningStorage) => Promise<boolean>) {
      try {
        this.notSaved = !storage || !(await work(storage))
      } catch {
        this.notSaved = true
      }
    },

    async addLearner(name: string, layout: LayoutId, now = new Date()) {
      const learner: Learner = {
        id: newId(now),
        name: name.trim(),
        layout,
        keyboard: { ...DEFAULT_KEYBOARD_LOOK },
        fonts: { ...DEFAULT_FONTS },
        sounds: { ...DEFAULT_SOUNDS },
        background: DEFAULT_BACKGROUND,
        choices: { ...DEFAULT_CHOICES, language: this.choices.language },
        games: DEFAULT_GAMES,
        startsAt: 1,
        createdAt: now.toISOString(),
      }
      this.data = withLearner(this.data, learner)
      await this.save((to) => to.saveLearner(plain(learner)))
      await this.choose(learner.id)
    },

    /** Shows (or sounds) a choice while a slider moves; `changeLearner` keeps it. */
    tryOut(choice: Partial<Pick<Learner, 'keyboard' | 'sounds' | 'choices' | 'games'>>) {
      if (this.learner) this.data = withLearner(this.data, { ...this.learner, ...choice })
    },

    async changeLearner(id: string, changes: Partial<Omit<Learner, 'id' | 'createdAt'>>) {
      const before = this.learners.find((learner) => learner.id === id)
      if (!before) return
      const learner = { ...before, ...changes }
      learner.name = learner.name.trim()
      this.data = withLearner(this.data, learner)
      await this.save((to) => to.saveLearner(plain(learner)))
    },

    async removeLearner(id: string) {
      this.data = withoutLearner(this.data, id)
      if (this.learnerId === id) this.learnerId = null
      await this.save((to) => to.removeLearner(id))
    },

    async choose(id: string) {
      this.learnerId = id
      this.data = { ...this.data, lastLearnerId: id }
      await this.save((to) => to.saveLastLearner(id))
    },

    /** Back to the list of learners. */
    leave() {
      this.learnerId = null
    },

    async recordPractice(practice: FinishedPractice) {
      this.data = withPractice(this.data, practice)
      await this.save((to) => to.savePractice(plain(practice)))
    },
  },
})
