/** The page's requests: read what is saved, and save what changed. */
import type { IpcMain } from 'electron'
import { CHANNELS } from '../shared/desktop-bridge'
import type { FinishedPractice, Learner } from '../shared/learning'
import {
  deleteLearner,
  readLearning,
  writeLastLearner,
  writeLearner,
  writePractice,
} from './library/learning'
import type { SqliteConnection } from './library/sqlite-connection'

export function handleLearningRequests(ipc: IpcMain, db: SqliteConnection): void {
  /** A save that fails is told to the page, which tells the learner. */
  const handleSave = <T>(channel: string, save: (value: T) => void) =>
    ipc.handle(channel, (_event, value: T) => {
      try {
        save(value)
        return true
      } catch (error) {
        console.error(error)
        return false
      }
    })

  ipc.handle(CHANNELS.load, () => readLearning(db))
  handleSave(CHANNELS.saveLearner, (learner: Learner) => writeLearner(db, learner))
  handleSave(CHANNELS.removeLearner, (id: string) => deleteLearner(db, id))
  handleSave(CHANNELS.savePractice, (practice: FinishedPractice) => writePractice(db, practice))
  handleSave(CHANNELS.saveLastLearner, (id: string | null) => writeLastLearner(db, id))
}
