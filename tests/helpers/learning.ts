import type { FinishedPractice, Learner, LearningData } from '../../shared/learning'
import type { LearningStorage } from '@/storage/learning-storage'
import { nothingSaved } from '../../shared/learning'

export const learner = (id: string, name = id, layout: Learner['layout'] = 'mac'): Learner => ({
  id,
  name,
  layout,
  keyboard: { hands: true, faintness: 0, latin: true },
  fonts: { texts: 'amiri', interface: 'own' },
  createdAt: `2026-12-24T10:00:0${id.length}.000Z`,
})

export const practice = (
  learnerId: string,
  part = '1-keys',
  day = '2026-12-24',
): FinishedPractice => ({
  attempt: { learnerId, part, accuracy: 0.97, speed: 20, at: `${day}T10:00:00.000Z` },
  keys: [
    { learnerId, character: 'ب', day, presses: 10, slips: 1, time: 3000 },
    { learnerId, character: 'ت', day, presses: 8, slips: 0, time: 2000 },
  ],
})

/** A storage that remembers what it was asked, and can be told to fail. */
export function fakeStorage(saved: LearningData = nothingSaved()) {
  const calls: string[] = []
  const state = { works: true }
  const save = (name: string) => async () => {
    calls.push(name)
    return state.works
  }
  const storage: LearningStorage = {
    load: async () => saved,
    saveLearner: save('learner'),
    removeLearner: save('remove'),
    savePractice: save('practice'),
    saveLastLearner: save('last'),
  }
  return { storage, calls, state }
}
