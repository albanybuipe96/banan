/**
 * The web version's storage: one JSON text in localStorage. A browser may refuse it (a private
 * window, a full disk); then every save answers false and the learner is told.
 */
import type {
  FinishedPractice,
  GameScore,
  Learner,
  LearningData,
  OwnText,
} from '../../shared/learning'
import type { LearningStorage } from './learning-storage'
import {
  withLearner,
  withoutLearner,
  withoutText,
  withPractice,
  withText,
} from '@/domain/learners/change-saved'
import { withScore } from '@/domain/learners/games'
import { readSaved } from '@/domain/learners/read-saved'

export const STORAGE_KEY = 'banan-v1'
/** A copy of a text that could not be read, kept in case it can be rescued. */
export const UNREADABLE_KEY = 'banan-v1-unreadable'

export class BrowserStorage implements LearningStorage {
  async load(): Promise<LearningData> {
    return this.read()
  }

  saveLearner(learner: Learner): Promise<boolean> {
    return this.change((data) => withLearner(data, learner))
  }

  removeLearner(id: string): Promise<boolean> {
    return this.change((data) => withoutLearner(data, id))
  }

  savePractice(practice: FinishedPractice): Promise<boolean> {
    return this.change((data) => withPractice(data, practice))
  }

  saveLastLearner(id: string | null): Promise<boolean> {
    return this.change((data) => ({ ...data, lastLearnerId: id }))
  }

  saveText(text: OwnText): Promise<boolean> {
    return this.change((data) => withText(data, text))
  }

  removeText(id: string): Promise<boolean> {
    return this.change((data) => withoutText(data, id))
  }

  saveScore(score: GameScore): Promise<boolean> {
    return this.change((data) => withScore(data, score))
  }

  private read(): LearningData {
    const text = localStorage.getItem(STORAGE_KEY)
    if (text === null) return readSaved(null)
    try {
      return readSaved(JSON.parse(text))
    } catch {
      localStorage.setItem(UNREADABLE_KEY, text)
      return readSaved(null)
    }
  }

  /** Reads again before each change, so a second tab's work isn't written over. */
  private async change(work: (data: LearningData) => LearningData): Promise<boolean> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(work(this.read())))
      return true
    } catch {
      return false
    }
  }
}
