/**
 * The contract between the desktop app (electron/) and the page (src/): the only things the page
 * may ask of the computer. The web version has no bridge.
 *
 * Both sides import this file, so TypeScript reports a mismatch as soon as one side changes.
 */
import type { FinishedPractice, GameScore, Learner, LearningData, OwnText } from './learning'

/** The names of the messages between the page and the main process. */
export const CHANNELS = {
  load: 'learning:load',
  saveLearner: 'learning:save-learner',
  removeLearner: 'learning:remove-learner',
  savePractice: 'learning:save-practice',
  saveLastLearner: 'learning:save-last-learner',
  saveText: 'learning:save-text',
  removeText: 'learning:remove-text',
  saveScore: 'learning:save-score',
  savePdf: 'page:save-pdf',
  dataPath: 'app:data-path',
  showAbout: 'app:show-about',
} as const

export type SaveOutcome = 'saved' | 'cancelled' | 'failed'

/** Each save says whether it worked. */
export interface DesktopBridge {
  isDesktop: true
  /** Node's name for the system: 'darwin' on a Mac, 'win32' on Windows. */
  platform: string
  load(): Promise<LearningData>
  /** Adds the learner, or changes the one with this id. */
  saveLearner(learner: Learner): Promise<boolean>
  /** Removes the learner and everything the learner did. */
  removeLearner(id: string): Promise<boolean>
  savePractice(practice: FinishedPractice): Promise<boolean>
  saveLastLearner(id: string | null): Promise<boolean>
  /** Adds the text, or changes the one with this id. */
  saveText(text: OwnText): Promise<boolean>
  removeText(id: string): Promise<boolean>
  saveScore(score: GameScore): Promise<boolean>
  /** The page as it prints, in a PDF with this name, where the learner chooses. */
  savePdf(name: string): Promise<SaveOutcome>
  /** The file that has all the learners' progress. */
  dataPath(): Promise<string>
  /** Calls back when «حول بَنان» is chosen in the app's menu. */
  onShowAbout(show: () => void): void
}

/** The bridge's name on the page's `window`. */
export const BRIDGE_NAME = 'bananDesktop'

declare global {
  interface Window {
    bananDesktop?: DesktopBridge
  }
}
