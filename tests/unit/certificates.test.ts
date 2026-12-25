import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Attempt } from '../../shared/learning'
import { certificateOf, lessonsMastered, lessonsOf, STAGE_IDS } from '@/domain/certificates'
import { fileName } from '@/domain/file-name'
import { LESSON_PARTS, LESSONS, partId, partsOf } from '@/domain/path/lessons'
import { marksFor, USUAL_TERMS } from '@/domain/path/mastery'
import { useCertificatesStore } from '@/stores/certificates-store'
import { useLearningStore } from '@/stores/learning-store'
import { usePracticeStore } from '@/stores/practice-store'
import { ar } from '@/strings/ar'
import { en } from '@/strings/en'
import { fakeStorage, practice } from '../helpers/learning'

const attempt = (part: string, day: number, changes: Partial<Attempt> = {}): Attempt => ({
  ...{ learnerId: 'a', part, accuracy: 0.98, speed: 40 },
  at: `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`,
  ...changes,
})
const twice = (part: string, day: number, changes = {}) => [
  attempt(part, day, changes),
  attempt(part, day, changes),
]
const through = (lessons: number[], day: number) =>
  lessons.flatMap(partsOf).flatMap((part) => twice(partId(part), day))
const of = (stage: Parameters<typeof certificateOf>[0], all: Attempt[], terms = USUAL_TERMS) =>
  certificateOf(stage, all, 'a', terms)

describe('the stages', () => {
  it('cover every lesson once, and the whole path every lesson that is not optional', () => {
    const single = STAGE_IDS.filter((stage) => stage !== 'path').flatMap(lessonsOf)
    expect(single).toEqual(LESSONS.map((_, index) => index + 1))
    expect(lessonsOf('path')).toEqual([...new Set(LESSON_PARTS.map(({ lesson }) => lesson))])
  })
})

describe('a certificate', () => {
  it('comes when the last part of its stage is mastered', () => {
    const paragraphs = through([31, 32, 33], 20)
    expect(of('paragraphs', paragraphs.slice(0, -1))).toBeNull()
    expect(of('paragraphs', paragraphs)).toMatchObject({ stage: 'paragraphs', speed: 40 })
    expect(certificateOf('paragraphs', paragraphs, 'b', USUAL_TERMS)).toBeNull()
  })

  it("has nothing of another learner's practices in it", () => {
    const own = through([31, 32, 33], 20)
    const other = through([31, 32, 33], 10).map((one) => ({ ...one, learnerId: 'b', speed: 99 }))
    expect(of('paragraphs', [...other, ...own])).toEqual(of('paragraphs', own))
  })

  it('keeps its date and figures, however much is practised afterwards', () => {
    const essays = [
      ...twice('34-essays', 20, { speed: 35 }),
      ...twice('35-essays', 21, { accuracy: 1, speed: 45 }),
    ]
    const first = of('essays', essays)
    expect(first).toMatchObject({ at: '2026-12-21T10:00:00.000Z', speed: 45 })
    expect(first!.accuracy).toBeCloseTo(0.99)
    expect(of('essays', [...essays, attempt('34-essays', 25, { speed: 90 })])).toEqual(first)
    // tries that fell short are not counted
    const short = attempt('34-essays', 19, { accuracy: 0.6 })
    expect(of('essays', [short, ...essays])).toEqual(first)
  })

  it('takes its speed from words, not from the keys alone', () => {
    const letters = through(lessonsOf('letters'), 20).map((one) =>
      one.part.endsWith('-keys') ? { ...one, speed: 200 } : one,
    )
    expect(of('letters', letters)!.speed).toBe(40)
  })

  it('is not given for a stage that the placement test passed over whole', () => {
    const terms = { ...USUAL_TERMS, startsAt: 26 }
    expect(of('letters', [], terms)).toBeNull()
    expect(lessonsMastered('letters', [], 'a', terms)).toBe(15)
    // but it is when some of it was practised
    expect(of('letters', twice('15-words', 20), terms)).toMatchObject({ stage: 'letters' })
  })

  it('is not lost when stricter marks are chosen', () => {
    const paragraphs = through([31, 32, 33], 20).map((one) => ({
      ...one,
      accuracy: 0.96,
      speed: 26,
    }))
    // changing the marks keeps the learner's place (progress-store.ts)
    const strict = { startsAt: 34, marks: marksFor('strict') }
    expect(of('paragraphs', paragraphs, strict)).toEqual(of('paragraphs', paragraphs))
  })

  it('says its dates in both calendars, and its skill in both languages', () => {
    expect(ar.certificates.gregorian('2026-12-25')).toBe('٢٥ ديسمبر ٢٠٢٦ م')
    expect(ar.certificates.hijri('2026-12-25')).toMatch(/^١٦ رجب ١٤٤٨ هـ$/)
    expect(en.certificates.gregorian('2026-12-25')).toBe('25 December 2026')
    expect(en.certificates.hijri('2026-12-25')).toContain('1448')
    for (const stage of STAGE_IDS) {
      expect(ar.certificates.skill(stage)).toContain('لإتقان')
      expect(en.certificates.skill(stage)).not.toContain('undefined')
    }
  })
})

describe('the name of its file', () => {
  it('has nothing that a computer refuses', () => {
    expect(fileName('شهادة إتقان: سعاد / مريم\n', 'pdf')).toBe('شهادة إتقان سعاد مريم.pdf')
    expect(fileName('a'.repeat(300), 'pdf').length).toBeLessThan(130)
  })
})

describe('the certificates of the learner', () => {
  beforeEach(async () => {
    setActivePinia(createPinia())
    await useLearningStore().start(fakeStorage().storage)
    await useLearningStore().addLearner('سعاد', 'mac')
  })
  afterEach(() => vi.unstubAllGlobals())
  const finish = async (part: string) => {
    const learning = useLearningStore()
    const one = practice(learning.learnerId!, part)
    // each a minute after the last, as in life
    const minute = String(learning.data.attempts.length).padStart(2, '0')
    one.attempt = { ...one.attempt, accuracy: 1, speed: 50, at: `2026-12-24T10:${minute}:00.000Z` }
    await learning.recordPractice(one)
  }

  it('are announced by the practice that brings them, and shown to no other learner', async () => {
    const [learning, certificates] = [useLearningStore(), useCertificatesStore()]
    await learning.changeLearner(learning.learnerId!, { startsAt: 33 })
    await finish('33-paragraphs')
    expect(certificates.justEarned).toBeNull()
    await finish('33-paragraphs')
    expect(certificates.justEarned?.stage).toBe('paragraphs')
    certificates.show('paragraphs')
    expect(certificates.shown?.stage).toBe('paragraphs')
    await finish('34-essays')
    expect(certificates.justEarned).toBeNull()
    await learning.addLearner('مريم', 'mac')
    expect(certificates.shown).toBeNull()
  })

  it('close when another learner comes, even one who has the same certificate', async () => {
    const [learning, certificates] = [useLearningStore(), useCertificatesStore()]
    const master = async () => {
      await learning.changeLearner(learning.learnerId!, { startsAt: 33 })
      await finish('33-paragraphs')
      await finish('33-paragraphs')
    }
    await master()
    certificates.show('paragraphs')
    await learning.addLearner('مريم', 'mac')
    await master()
    expect(certificates.justEarned?.stage).toBe('paragraphs')
    expect(certificates.shown).toBeNull()
  })

  it('are saved as a PDF by the desktop app, which says how it went', async () => {
    const [learning, certificates] = [useLearningStore(), useCertificatesStore()]
    const savePdf = vi.fn()
    vi.stubGlobal('bananDesktop', { savePdf })
    await learning.changeLearner(learning.learnerId!, { startsAt: 33 })
    await finish('33-paragraphs')
    await finish('33-paragraphs')
    certificates.show('paragraphs')
    for (const [outcome, said] of [
      ['saved', 'saved'],
      ['cancelled', null],
      ['failed', 'failed'],
    ] as const) {
      savePdf.mockResolvedValueOnce(outcome)
      await certificates.savePdf()
      expect(certificates.saved).toBe(said)
    }
    expect(savePdf).toHaveBeenCalledWith('شهادة إتقان الفِقرات سعاد.pdf')
  })

  it('end with the one for the whole path', async () => {
    const learning = useLearningStore()
    await learning.changeLearner(learning.learnerId!, { startsAt: 35 })
    await finish('35-essays')
    await finish('35-essays')
    expect(useCertificatesStore().justEarned?.stage).toBe('path')
  })

  it('leave a result to come back to, but not a practice under way', async () => {
    const [learning, practiceStore] = [useLearningStore(), usePracticeStore()]
    await learning.changeLearner(learning.learnerId!, { startsAt: 33 })
    practiceStore.start({ lesson: 1, kind: 'keys' }, 1)
    useCertificatesStore().show('letters')
    expect(practiceStore.part).toBeNull()
    practiceStore.start({ lesson: 1, kind: 'keys' }, 1)
    practiceStore.finish(1)
    useCertificatesStore().show('letters')
    expect(practiceStore.result).not.toBeNull()
  })
})
