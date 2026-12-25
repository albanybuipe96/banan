import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { LESSON_PARTS, partId, TASHKEEL_PARTS, type LessonPart } from '@/domain/path/lessons'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { useProgressStore } from '@/stores/progress-store'
import { fakeStorage } from '../../helpers/learning'

const KEYS: LessonPart = { lesson: 1, kind: 'keys' }
const WORDS: LessonPart = { lesson: 2, kind: 'words' }
const ESCAPE = { code: 'Escape', shift: false, option: false }
const WRONG = { code: 'KeyQ', shift: false, option: false }

/** Types the whole practice as the keyboard on the screen asks, `gap` ms apart. */
function typeToTheEnd(gap: number) {
  const practice = usePracticeStore()
  for (let now = 0; !practice.result; now += gap) practice.press(practice.nextPress!, now)
}

beforeEach(async () => {
  setActivePinia(createPinia())
  await useLearningStore().start(fakeStorage().storage)
  await useLearningStore().addLearner('سعاد', 'mac')
})

describe('a practice', () => {
  it('goes from line to line and ends with a result that is recorded', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    expect(practice.lines).toHaveLength(4)
    typeToTheEnd(300)
    expect(practice.sessions).toHaveLength(4)
    expect(practice.result!.accuracy).toBe(1)
    expect(useProgressStore().passes(KEYS)).toBe(1)
    const { keyDays } = useLearningStore().data
    expect(keyDays.find((key) => key.character === 'ب')!.presses).toBeGreaterThan(12)
  })

  it('marks the wrong key until the next press, and does not move', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    expect(practice.press(WRONG, 0)).toBe(true)
    expect(practice.wrongCode).toBe('KeyQ')
    expect(practice.session!.position).toBe(0)
    practice.press(practice.nextPress!, 300)
    expect(practice.wrongCode).toBeNull()
    expect(practice.weakKeys).toEqual(['ب'])
  })

  it('leaves keys that type nothing to the computer, and counts no slip', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    expect(practice.press(ESCAPE, 0)).toBe(false)
    expect(practice.session!.wrongPresses).toBe(0)
  })

  it('opens the next part after two good tries; slow words are not enough', () => {
    const practice = usePracticeStore()
    const progress = useProgressStore()
    for (let i = 0; i < 2; i++) {
      practice.start(WORDS, i)
      typeToTheEnd(2000)
    }
    expect(progress.isMastered(WORDS)).toBe(false)
    for (let i = 0; i < 2; i++) {
      practice.start(WORDS, i)
      typeToTheEnd(300)
    }
    expect(progress.isMastered(WORDS)).toBe(true)
    expect(progress.after(WORDS)).toEqual({ lesson: 3, kind: 'keys' })
    expect(progress.after({ lesson: 23, kind: 'words' })).toBeNull()
    expect(progress.after({ lesson: 24, kind: 'words' })).toEqual({ lesson: 25, kind: 'keys' })
  })

  it('offers the letters that were missed, and leaves the path alone', async () => {
    const practice = usePracticeStore()
    const progress = useProgressStore()
    practice.review(1)
    expect(practice.part).toBeNull()
    practice.start(KEYS, 1)
    for (let now = 0; !practice.result; now += 300) {
      if (practice.nextCharacter === 'ت') practice.press(WRONG, now)
      practice.press(practice.nextPress!, now)
    }
    expect(progress.weakKeys).toEqual(['ت'])
    practice.review(1)
    expect(practice.part).toEqual({ lesson: 1, kind: 'review' })
    typeToTheEnd(300)
    expect(practice.result!.accuracy).toBe(1)
    expect(progress.current).toEqual(KEYS)
  })

  it.each(['mac', 'windows'] as const)(
    'can type every part of every lesson: %s',
    async (layout) => {
      const practice = usePracticeStore()
      await useLearningStore().addLearner('خالد', layout)
      for (const part of [...LESSON_PARTS, ...TASHKEEL_PARTS]) {
        practice.start(part, 3)
        typeToTheEnd(300)
        expect(practice.result!.accuracy, partId(part)).toBe(1)
      }
    },
  )

  it('leaves the path as it is when one part follows another', () => {
    const practice = usePracticeStore()
    const { parts } = useProgressStore()
    const before = JSON.stringify(parts)
    practice.start(parts[0]!, 1)
    practice.start(parts[1]!, 1)
    expect(JSON.stringify(parts)).toBe(before)
  })

  it('starts clean each time', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    typeToTheEnd(300)
    practice.start(KEYS, 2)
    expect(practice.result).toBeNull()
    expect(practice.sessions).toHaveLength(1)
  })
})
