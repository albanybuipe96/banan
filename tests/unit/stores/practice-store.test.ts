import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { LESSON_PARTS, partId, TASHKEEL_PARTS, type LessonPart } from '@/domain/path/lessons'
import { STOPPED, timeOn } from '@/domain/typing/stopwatch'
import { useLearningStore } from '@/stores/learning-store'
import { BACKSPACE, usePracticeStore } from '@/stores/practice-store'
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
    expect(progress.after({ lesson: 23, kind: 'words' })).toEqual({ lesson: 26, kind: 'sentences' })
    expect(progress.after({ lesson: 35, kind: 'essays' })).toBeNull()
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

  it.each(['mac', 'mac-apple', 'windows'] as const)(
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

  it('lets a mistake stay in a text, asks for Backspace, and ends only when all is right', () => {
    const practice = usePracticeStore()
    practice.start({ lesson: 26, kind: 'sentences' })
    expect(practice.lines).toHaveLength(5)
    practice.press(WRONG, 0)
    expect([practice.session!.position, practice.isWrong]).toEqual([1, true])
    expect(practice.nextPress).toEqual(BACKSPACE)
    practice.press(BACKSPACE, 300)
    expect([practice.session!.position, practice.isWrong]).toEqual([0, false])
    typeToTheEnd(300)
    const characters = practice.lines.join('').length
    expect(practice.result!.accuracy).toBeCloseTo(characters / (characters + 1))
  })

  it('leaves Backspace alone where the text waits', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    practice.press(practice.nextPress!, 0)
    expect(practice.press(BACKSPACE, 300)).toBe(false)
    expect(practice.session!.position).toBe(1)
  })

  it('brings the texts of a lesson in turn', () => {
    const practice = usePracticeStore()
    const part: LessonPart = { lesson: 31, kind: 'paragraphs' }
    const texts = Array.from({ length: 5 }, () => {
      practice.start(part)
      const text = practice.lines.join(' ')
      typeToTheEnd(100)
      return text
    })
    expect(new Set(texts.slice(0, 4)).size).toBe(4)
    expect(texts[4]).toBe(texts[0])
  })

  it('keeps an essay left before its end, for its own learner', async () => {
    const practice = usePracticeStore()
    const learning = useLearningStore()
    const essay: LessonPart = { lesson: 34, kind: 'essays' }
    practice.start(essay)
    practice.leave()
    expect(practice.isKept(essay)).toBe(false)
    practice.start(essay)
    for (let now = 0; now < 250 * 100; now += 100) practice.press(practice.nextPress!, now)
    const { length } = practice.sessions
    const { position, time } = practice.session!
    practice.leave(30_000)
    expect([practice.part, practice.isKept(essay)]).toEqual([null, true])
    const first = learning.learnerId!
    await learning.addLearner('خالد', 'mac')
    expect(practice.isKept(essay)).toBe(false)
    await learning.choose(first)
    practice.start(essay)
    expect([practice.sessions.length, practice.session!.position]).toEqual([length, position])
    expect(practice.watch).toEqual({ counted: 30_000, since: null })
    // the hour away is not typing
    practice.press(practice.nextPress!, 3_600_000)
    expect(practice.session!.time).toBe(time)
    typeToTheEnd(100)
    expect(practice.isKept(essay)).toBe(false)
  })

  it('runs its clock from the first key to the last', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    practice.pause(500)
    expect([practice.isPaused, practice.watch]).toEqual([false, STOPPED])
    typeToTheEnd(300)
    const presses = practice.lines.join('').length
    expect(practice.watch).toEqual({ counted: (presses - 1) * 300, since: null })
  })

  it('waits while it is paused: the clock, the keys and the speed', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    practice.press(practice.nextPress!, 1000)
    practice.press(practice.nextPress!, 1300)
    practice.pause(2000)
    // the key is used up, so that Space doesn't scroll, but nothing is typed
    expect(practice.press(practice.nextPress!, 2100)).toBe(true)
    expect(practice.session!.position).toBe(2)
    practice.resume(60_000)
    practice.press(practice.nextPress!, 60_500)
    expect(practice.session!.position).toBe(3)
    expect(timeOn(practice.watch, 60_500)).toBe(1500)
    expect(practice.session!.time).toBe(300)
  })

  it('begins the same text again', () => {
    const practice = usePracticeStore()
    practice.start(KEYS, 1)
    const lines = [...practice.lines]
    for (let now = 0; practice.sessions.length < 2; now += 300) {
      practice.press(practice.nextPress!, now)
    }
    practice.pause(9000)
    practice.restart()
    expect(practice.lines).toEqual(lines)
    expect([practice.sessions.length, practice.session!.position]).toEqual([1, 0])
    expect([practice.isPaused, practice.watch]).toEqual([false, STOPPED])
    expect(useLearningStore().data.attempts).toHaveLength(0)
  })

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

describe('the placement test', () => {
  const type = (press: (practice: ReturnType<typeof usePracticeStore>) => void) => {
    const practice = usePracticeStore()
    practice.startPlacement(3)
    for (let steps = 0; !practice.result && steps < 5000; steps++) press(practice)
    return practice
  }

  it('goes on while the steps are passed, and opens what is before the place', async () => {
    let now = 0
    const practice = type((it) => it.press(it.nextPress!, (now += 200)))
    expect([practice.sessions.length, practice.lessonToStart]).toEqual([7, 34])
    const progress = useProgressStore()
    await progress.startFrom(34)
    expect(progress.current).toEqual({ lesson: 34, kind: 'essays' })
    expect(progress.isOpen({ lesson: 30, kind: 'sentences' })).toBe(true)
    expect(progress.isOpen({ lesson: 35, kind: 'essays' })).toBe(false)
    // the tashkīl was not asked about, but its keys are
    expect(progress.isMastered({ lesson: 24, kind: 'keys' })).toBe(false)
    expect(progress.isOpen({ lesson: 24, kind: 'keys' })).toBe(true)
    // a worse day takes nothing back
    await progress.startFrom(5)
    expect(progress.startsAt).toBe(34)
  })

  it('stops at the first step that is not passed', () => {
    let now = 0
    const practice = type((it) => it.press(it.nextPress!, (now += 4000)))
    expect([practice.sessions.length, practice.lessonToStart]).toEqual([1, 1])
    expect(useProgressStore().masteredCount).toBe(0)
  })

  it('is ended by the learner, who is placed by what was typed', () => {
    const practice = usePracticeStore()
    practice.startPlacement(3)
    practice.endPlacement(0)
    expect([practice.part, practice.result]).toEqual([null, null])
    practice.startPlacement(3)
    practice.press(practice.nextPress!, 0)
    practice.endPlacement(300)
    expect(practice.result).not.toBeNull()
    expect(practice.lessonToStart).toBeLessThanOrEqual(5)
  })
})
