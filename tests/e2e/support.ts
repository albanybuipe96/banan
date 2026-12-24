import type { Page } from '@playwright/test'

/** Presses the key the screen asks for; returns its code. */
export async function pressNext(page: Page): Promise<string> {
  const code = (await page.locator('.key.next').getAttribute('data-code'))!
  await page.keyboard.press(code)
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
