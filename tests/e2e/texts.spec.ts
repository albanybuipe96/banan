import { expect, test } from '@playwright/test'
import { openAsLearner, openPart, practiceOverflow, pressNext, typeToTheEnd } from './support'

/** Every part of the main path before a lesson. */
const before = (lesson: number): string[] =>
  Array.from({ length: lesson - 1 }, (_, index) => index + 1).flatMap((n) => {
    if (n <= 23) return [`${n}-keys`, `${n}-words`]
    if (n <= 25) return []
    if (n <= 30) return [`${n}-sentences`]
    return [n <= 33 ? `${n}-paragraphs` : `${n}-essays`]
  })

test('after the signs come sentences, typed with their source in sight', async ({ page }) => {
  await openAsLearner(page, before(27))
  // the path opens on the page where the learner is
  await expect(page.locator('.chapter h2').first()).toHaveText('الـجمل')
  await page.locator('.next-step section:has(.next-name) button').click()
  await expect(page.locator('.practice-source')).toContainText('الأدب الصغير')
  await typeToTheEnd(page)
  await expect(page.locator('h1')).toHaveText('أحسنتَ! مرّة أخرى وتُتقنه')
})

test('a mistake stays until Backspace takes it away', async ({ page }) => {
  await openAsLearner(page, before(31))
  await openPart(page, 31, 0)
  await pressNext(page)
  await page.keyboard.press('KeyG')
  await page.keyboard.press('KeyG')
  await expect(page.locator('.run-mistake')).toHaveCount(1)
  await expect(page.locator('.key.next')).toHaveAttribute('data-code', 'Backspace')
  await expect(page.locator('.finger-tip')).toHaveText('احذف الـخطأ بمفتاح الـحذف')
  await page.keyboard.press('Backspace')
  await page.keyboard.press('Backspace')
  await expect(page.locator('.run-mistake')).toHaveCount(0)
  await expect(page.locator('.finger-tip')).toContainText('الـحرف التالي')
})

test('an essay left in the middle goes on from there', async ({ page }) => {
  await openAsLearner(page, before(34))
  await openPart(page, 34, 0)
  for (let i = 0; i < 12; i++) await pressNext(page)
  const typed = await page.locator('.run-typed').textContent()
  await page.keyboard.press('Escape')
  await expect(page.locator('.lesson-part.current')).toContainText('أكمِل')
  await page.locator('.next-step section:has(.next-name) button').click()
  await expect(page.locator('.run-typed')).toHaveText(typed!)
})

for (const size of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1000, height: 670 },
]) {
  test(`every page of the longest texts fits: ${size.width} × ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    await openAsLearner(page, before(35))
    const whatIsOver = () =>
      page.evaluate(() => {
        const { scrollHeight, clientHeight } = document.documentElement
        const cutOff = [...document.querySelectorAll('.next-step, .chapter, .lesson-part')]
          .filter((e) => e.scrollHeight > e.clientHeight + 1)
          .map((e) => e.className)
        const tooWide = [...document.querySelectorAll('.lesson-title')]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent)
        return [scrollHeight - clientHeight, ...cutOff, ...tooWide]
      })
    expect(await whatIsOver()).toEqual([0])
    for (const lesson of [30, 32, 35]) {
      await openPart(page, lesson, 0)
      await expect(page.locator('.practice-line')).toBeVisible()
      expect(await practiceOverflow(page), `${lesson}`).toEqual([])
      await page.keyboard.press('Escape')
    }
  })
}
