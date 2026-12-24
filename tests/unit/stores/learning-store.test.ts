import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { nothingSaved } from '../../../shared/learning'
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
    await store.changeLearner(store.learnerId!, 'عائشة', 'mac')
    expect(store.layout.id).toBe('mac')
    await store.removeLearner(store.learnerId!)
    expect(store.learner).toBeNull()
    expect(calls).toEqual(['learner', 'last', 'learner', 'remove'])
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
})
