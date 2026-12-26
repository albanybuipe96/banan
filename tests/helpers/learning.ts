import { DEFAULT_GAMES } from '../../shared/game-tuning'
import type {
  FinishedPractice,
  GameScore,
  Learner,
  LearningData,
  OwnText,
} from '../../shared/learning'
import type { LearningStorage } from '@/storage/learning-storage'
import { nothingSaved } from '../../shared/learning'

export const learner = (id: string, name = id, layout: Learner['layout'] = 'mac'): Learner => ({
  id,
  name,
  layout,
  keyboard: { hands: true, faintness: 0, latin: true },
  fonts: { texts: 'amiri', interface: 'own' },
  sounds: { keys: 'soft', keysVolume: 70, music: true, musicVolume: 50 },
  background: 'stars',
  choices: {
    theme: 'green',
    textSize: 'usual',
    marks: 'usual',
    language: 'ar',
    clearness: 50,
    birds: 'none',
    fish: 'none',
  },
  games: DEFAULT_GAMES,
  startsAt: 1,
  createdAt: `2026-12-24T10:00:0${id.length}.000Z`,
})

export const ownText = (id: string, learnerId: string): OwnText => ({
  id,
  learnerId,
  title: `نص ${id}`,
  text: 'العِلم نور',
  withMarks: false,
  place: 0,
  createdAt: '2026-12-25T10:00:00.000Z',
})

export const score = (learnerId: string, points: number): GameScore => ({
  learnerId,
  game: 'rain',
  score: points,
  at: '2026-12-25T11:00:00.000Z',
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
  const save = (name: string) => async (sent: unknown) => {
    // the desktop's bridge copies what it is given, and throws at what it can't copy
    structuredClone(sent)
    calls.push(name)
    return state.works
  }
  const storage: LearningStorage = {
    load: async () => saved,
    saveLearner: save('learner'),
    removeLearner: save('remove'),
    savePractice: save('practice'),
    saveLastLearner: save('last'),
    saveText: save('text'),
    removeText: save('remove text'),
    saveScore: save('score'),
  }
  return { storage, calls, state }
}
