import type { Page } from '@playwright/test'
import type { LayoutId, LearningData } from '../../shared/learning'
import { localDay } from '../../src/domain/dates'

const STORAGE_KEY = 'banan-v1'

/** Opens the app as a learner who has mastered these parts (given as '1-keys', '2-words' …). */
export async function openAsLearner(
  page: Page,
  mastered: string[] = [],
  layout: LayoutId = 'mac',
  weakKeys: string[] = [],
) {
  const at = '2026-12-24T10:00:00.000Z'
  const attempt = (part: string) => ({ learnerId: 'a', part, accuracy: 1, speed: 30, at })
  const saved: LearningData = {
    learners: [
      {
        id: 'a',
        name: 'سعاد',
        layout,
        keyboard: { hands: true, faintness: 0, latin: true },
        createdAt: at,
      },
    ],
    attempts: mastered.flatMap((part) => [attempt(part), attempt(part)]),
    keyDays: weakKeys.map((character) => ({
      learnerId: 'a',
      character,
      day: localDay(new Date()),
      presses: 20,
      slips: 5,
      time: 0,
    })),
    lastLearnerId: 'a',
  }
  await page.goto('/')
  await page.evaluate(
    ([key, text]) => localStorage.setItem(key!, text!),
    [STORAGE_KEY, JSON.stringify(saved)],
  )
  await page.reload()
}

/** What the screen asks for next ('Shift+KeyD'), or null when the practice is over. */
const nextPress = (page: Page): Promise<string | null> =>
  // one question a key, not several: a slow computer types whole lessons in these tests
  page.evaluate(() => {
    const code = document.querySelector('.key.next')?.getAttribute('data-code')
    if (!code) return null
    return document.querySelector('.key.held') ? `Shift+${code}` : code
  })

/** Presses the key the screen asks for. */
export async function pressNext(page: Page): Promise<void> {
  await page.locator('.key.next').waitFor()
  await page.keyboard.press((await nextPress(page))!)
}

/** Types the practice to its end as the screen asks. */
export async function typeToTheEnd(page: Page): Promise<void> {
  await page.locator('.key.next').waitFor()
  for (let press = await nextPress(page); press; press = await nextPress(page)) {
    await page.keyboard.press(press)
  }
}

/** Opens a part of a lesson: its keys (0) or its words (1). */
export const openPart = (page: Page, lesson: number, part: number) =>
  page
    .locator('.lesson-card')
    .nth(lesson - 1)
    .locator('.lesson-part')
    .nth(part)
    .click()
