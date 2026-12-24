import type { Page } from '@playwright/test'
import type { LayoutId, LearningData } from '../../shared/learning'

const STORAGE_KEY = 'banan-v1'

/** Opens the app as a learner who has mastered these parts (given as '1-keys', '2-words' …). */
export async function openAsLearner(page: Page, mastered: string[] = [], layout: LayoutId = 'mac') {
  const at = '2026-12-24T10:00:00.000Z'
  const attempt = (part: string) => ({ learnerId: 'a', part, accuracy: 1, speed: 30, at })
  const saved: LearningData = {
    learners: [{ id: 'a', name: 'سعاد', layout, createdAt: at }],
    attempts: mastered.flatMap((part) => [attempt(part), attempt(part)]),
    keyDays: [],
    lastLearnerId: 'a',
  }
  await page.goto('/')
  await page.evaluate(
    ([key, text]) => localStorage.setItem(key!, text!),
    [STORAGE_KEY, JSON.stringify(saved)],
  )
  await page.reload()
}

/** Presses the key the screen asks for; returns its code. */
export async function pressNext(page: Page): Promise<string> {
  const code = (await page.locator('.key.next').getAttribute('data-code'))!
  const shift = (await page.locator('.shift.held').count()) ? 'Shift+' : ''
  await page.keyboard.press(shift + code)
  return code
}

/** Types the practice to its end as the screen asks. */
export async function typeToTheEnd(page: Page): Promise<void> {
  while (await page.locator('.practice-page').isVisible()) await pressNext(page)
}

/** Opens a part of a lesson: its keys (0) or its words (1). */
export const openPart = (page: Page, lesson: number, part: number) =>
  page
    .locator('.lesson-card')
    .nth(lesson - 1)
    .locator('.lesson-part')
    .nth(part)
    .click()
