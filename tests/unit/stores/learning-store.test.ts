import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nothingSaved } from '../../../shared/learning'
import { KEY_PARTS, partId } from '@/domain/path/lessons'
import { useLearningStore } from '@/stores/learning-store'
import { useProgressStore } from '@/stores/progress-store'
import { fakeStorage, learner, practice } from '../../helpers/learning'

beforeEach(() => setActivePinia(createPinia()))

describe('the learners', () => {
  it('go straight to the lessons when alone, and are asked for when several', async () => {
    const store = useLearningStore()
    await store.start(fakeStorage({ ...nothingSaved(), learners: [learner('a')] }).storage)
    expect(store.learner?.id).toBe('a')
    const two = { ...nothingSaved(), learners: [learner('a'), learner('b')], lastLearnerId: 'b' }
    await store.start(fakeStorage(two).storage)
    expect(store.learner).toBeNull()
  })

  it('are added, changed and removed, and saved each time', async () => {
    const store = useLearningStore()
    const { storage, calls } = fakeStorage()
    await store.start(storage)
    await store.addLearner('  عائشة ', 'windows')
    expect(store.learner).toMatchObject({ name: 'عائشة', layout: 'windows' })
    expect(store.layout.id).toBe('windows')
    await store.changeLearner(store.learnerId!, { layout: 'mac' })
    expect(store.layout.id).toBe('mac')
    await store.removeLearner(store.learnerId!)
    expect(store.learner).toBeNull()
    expect(calls).toEqual(['learner', 'last', 'learner', 'remove'])
  })

  it('are asked for in the language of the last, which a new one gets too', async () => {
    const store = useLearningStore()
    const english = learner('b')
    english.choices.language = 'en'
    const saved = { ...nothingSaved(), learners: [learner('a'), english], lastLearnerId: 'b' }
    await store.start(fakeStorage(saved).storage)
    expect(store.learner).toBeNull()
    expect(store.choices.language).toBe('en')
    await store.addLearner('Aisha', 'mac')
    expect(store.learner?.choices.language).toBe('en')
    await store.choose('a')
    expect(store.choices.language).toBe('ar')
  })

  it('are told when saving fails, and when it works again', async () => {
    const store = useLearningStore()
    const { storage, state } = fakeStorage()
    await store.start(storage)
    state.works = false
    await store.addLearner('أ', 'mac')
    expect(store.notSaved).toBe(true)
    expect(store.learner).not.toBeNull()
    state.works = true
    await store.recordPractice(practice(store.learnerId!))
    expect(store.notSaved).toBe(false)
  })

  it('each have their own progress', async () => {
    const store = useLearningStore()
    const progress = useProgressStore()
    await store.start(
      fakeStorage({ ...nothingSaved(), learners: [learner('a'), learner('b')] }).storage,
    )
    await store.recordPractice(practice('a'))
    await store.recordPractice(practice('a'))
    await store.choose('b')
    expect(progress.isOpen({ lesson: 2, kind: 'keys' })).toBe(false)
    await store.choose('a')
    expect(progress.isOpen({ lesson: 2, kind: 'keys' })).toBe(true)
    expect(progress.isOpen({ lesson: 2, kind: 'words' })).toBe(false)
    expect([progress.masteredBy('a'), progress.masteredBy('b')]).toEqual([1, 0])
  })

  it('may learn the tashkīl once every key is mastered, without waiting for the texts', async () => {
    const store = useLearningStore()
    const progress = useProgressStore()
    await store.start(fakeStorage({ ...nothingSaved(), learners: [learner('a')] }).storage)
    const twice = async (part: string) => {
      await store.recordPractice(practice('a', part))
      await store.recordPractice(practice('a', part))
    }
    const parts = KEY_PARTS.map(partId)
    for (const part of parts.slice(0, -1)) await twice(part)
    expect(progress.isOpen({ lesson: 24, kind: 'keys' })).toBe(false)
    await twice(parts.at(-1)!)
    expect(progress.current).toEqual({ lesson: 26, kind: 'sentences' })
    expect(progress.isOpen({ lesson: 24, kind: 'keys' })).toBe(true)
    expect(progress.isOpen({ lesson: 24, kind: 'words' })).toBe(false)
  })
})

describe('stricter marks', () => {
  it('never close what was already open', async () => {
    const learning = useLearningStore()
    await learning.start(fakeStorage().storage)
    await learning.addLearner('سعاد', 'mac')
    const learnerId = learning.learnerId!
    const progress = useProgressStore()
    const pass = (part: string) => ({ learnerId, part, accuracy: 0.95, speed: 12, at: '' })
    const parts = ['1-keys', '2-keys', '2-words', '3-keys', '3-words']
    learning.data = { ...learning.data, attempts: parts.flatMap((one) => [pass(one), pass(one)]) }
    expect(progress.current).toEqual({ lesson: 4, kind: 'keys' })
    await progress.setMarks('strict')
    expect(progress.current).toEqual({ lesson: 4, kind: 'keys' })
    expect(progress.isMastered({ lesson: 3, kind: 'words' })).toBe(true)
    expect(progress.terms.marks.words.speed).toBe(18)
  })
})
