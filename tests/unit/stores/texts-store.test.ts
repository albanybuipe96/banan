import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { ownPart } from '@/domain/path/lessons'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { LONGEST_TEXT, useTextsStore } from '@/stores/texts-store'
import { fakeStorage } from '../../helpers/learning'

let calls: string[]
beforeEach(async () => {
  setActivePinia(createPinia())
  const fake = fakeStorage()
  calls = fake.calls
  await useLearningStore().start(fake.storage)
  await useLearningStore().addLearner('سعاد', 'mac')
})

const LONG = Array.from({ length: 400 }, () => 'كِتاب').join(' ')

function typeToTheEnd() {
  const practice = usePracticeStore()
  for (let now = 0; !practice.result; now += 200) practice.press(practice.nextPress!, now)
}

async function added(text = LONG) {
  const texts = useTextsStore()
  await texts.add('', text)
  return texts.texts[0]!.id
}

describe('own texts', () => {
  it('are saved, changed and removed, and belong to one learner', async () => {
    const texts = useTextsStore()
    const id = await added('العِلم نور')
    expect(texts.texts[0]).toMatchObject({
      title: 'العلم نور',
      text: 'العِلم نور',
      withMarks: false,
    })
    await texts.change(id, { title: ' حكمة ' })
    expect(texts.texts[0]!.title).toBe('حكمة')
    await useLearningStore().addLearner('خالد', 'mac')
    expect(texts.texts).toEqual([])
    await useLearningStore().choose(useLearningStore().learners[0]!.id)
    await texts.remove(id)
    expect(texts.texts).toEqual([])
    expect(calls.filter((call) => call.includes('text'))).toEqual(['text', 'text', 'remove text'])
  })

  it('are refused when there is nothing to type, or too much', () => {
    const texts = useTextsStore()
    expect(texts.problemWith('  ')).toBe('empty')
    expect(texts.problemWith('only English')).toBe('empty')
    expect(texts.problemWith('ا'.repeat(LONGEST_TEXT + 1))).toBe('tooLong')
    expect(texts.problemWith('نور')).toBeNull()
  })

  it('are typed sitting after sitting, beside the path', async () => {
    const [texts, practice, progress] = [useTextsStore(), usePracticeStore(), useProgressStore()]
    const id = await added()
    const next = progress.current
    texts.practise(id)
    expect(practice.lines.join(' ')).not.toMatch(/\p{Mn}/u)
    typeToTheEnd()
    const reached = texts.byId(id)!.place
    expect(reached).toBeGreaterThan(100)
    // the same sitting again doesn't move the place
    practice.restart()
    typeToTheEnd()
    expect(texts.byId(id)!.place).toBe(reached)
    while (!texts.isFinished(texts.byId(id)!)) {
      practice.start(ownPart(id))
      typeToTheEnd()
    }
    practice.start(ownPart(id))
    expect(practice.lines[0]).toMatch(/^كتاب/)
    expect(progress.current).toEqual(next)
    expect(useLearningStore().data.attempts[0]!.part).toBe(`own-${id}`)
  })

  it('begin their practice anew when the text or its marks change', async () => {
    const [texts, practice] = [useTextsStore(), usePracticeStore()]
    const id = await added()
    texts.practise(id)
    practice.press(practice.nextPress!, 0)
    practice.leave()
    expect(practice.isKept(ownPart(id))).toBe(true)
    await texts.change(id, { withMarks: true })
    expect(practice.isKept(ownPart(id))).toBe(false)
    texts.practise(id)
    expect(practice.lines[0]).toMatch(/^كِتاب/)
    typeToTheEnd()
    expect(texts.byId(id)!.place).toBeGreaterThan(0)
    await texts.change(id, { text: 'نص آخر' })
    expect([texts.byId(id)!.place, practice.part]).toEqual([0, null])
  })

  it('set an essay under way down, not away', async () => {
    const practice = usePracticeStore()
    const id = await added()
    const essay = { lesson: 34, kind: 'essays' } as const
    practice.start(essay)
    practice.press(practice.nextPress!, 0)
    useTextsStore().practise(id)
    expect(practice.isKept(essay)).toBe(true)
  })
})
