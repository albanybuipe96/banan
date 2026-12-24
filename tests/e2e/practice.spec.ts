import { expect, test } from '@playwright/test'
import { openAsLearner, openPart, pressNext, typeToTheEnd } from './support'

test.beforeEach(async ({ page }) => {
  await openAsLearner(page)
})

test('two good tries master the first lesson and lead to the next', async ({ page }) => {
  await openPart(page, 1, 0)
  await expect(page.locator('.practice-line')).toHaveText('بببب تتتت ببتت تتبب بتبت تبتب')
  await typeToTheEnd(page)
  await expect(page.locator('.result-page h1')).toHaveText('أحسنتَ! مرّة أخرى وتُتقنه')
  // a learner still typing presses Space: nothing may start by itself
  await page.keyboard.press('Space')
  await expect(page.locator('.result-page')).toBeVisible()

  await page.keyboard.press('Enter')
  await typeToTheEnd(page)
  await expect(page.locator('.result-page h1')).toHaveText('أتقنتَ هٰذا الـجزء')
  await page.keyboard.press('Enter')
  await expect(page.locator('.practice-page h1')).toContainText('الدرس ٢')

  await page.keyboard.press('Escape')
  await expect(page.locator('.lesson-part.mastered')).toHaveCount(1)
  await expect(page.locator('.lesson-card').nth(1).locator('.lesson-part.current')).toHaveCount(1)
})

test('a wrong key waits, is shown, and lowers the accuracy', async ({ page }) => {
  await openPart(page, 1, 0)
  await pressNext(page)
  await page.keyboard.press('KeyQ')
  await expect(page.locator('.key.wrong')).toHaveAttribute('data-code', 'KeyQ')
  await expect(page.locator('.practice-stats dd').first()).toHaveText('٥٠٪')
  await pressNext(page)
  await expect(page.locator('.key.wrong')).toHaveCount(0)
  await expect(page.locator('.run-slip')).toHaveText('ب')
})

test('the finger to use is named', async ({ page }) => {
  await openPart(page, 1, 0)
  await expect(page.locator('.finger-tip')).toContainText('بالسبّابة من اليد اليسرى')
  for (let i = 0; i < 4; i++) await pressNext(page)
  await expect(page.locator('.finger-tip')).toHaveText('الـمسافة بالإبهام')
})

test('the Windows layout has its own keys, and types لا with one', async ({ page }) => {
  await openAsLearner(page, ['1-keys', '2-keys'], 'windows')
  await openPart(page, 2, 1)
  await expect(page.locator('[data-code="KeyV"]')).toHaveText('ر')
  // go to the first لا of the drill, then type it with its own key
  const line = page.locator('.practice-line')
  while (
    !(await line.locator('.run-next, .run-next + .run-waiting').allTextContents())
      .join('')
      .startsWith('لا')
  )
    await pressNext(page)
  const typedBefore = (await line.locator('.run-typed').allTextContents()).join('').length
  await page.keyboard.press('KeyB')
  await expect(page.locator('.key.wrong')).toHaveCount(0)
  await expect
    .poll(async () => (await line.locator('.run-typed').allTextContents()).join('').length)
    .not.toBe(typedBefore + 1)
})

test('colouring letters does not break their joins', async ({ page }) => {
  await openAsLearner(page, ['1-keys', '2-keys'])
  await openPart(page, 2, 1)
  for (let i = 0; i < 4; i++) await pressNext(page)
  const [coloured, plain] = await page.locator('.practice-line').evaluate((line) => {
    const copy = line.cloneNode() as HTMLElement
    copy.textContent = line.textContent
    copy.style.width = line.style.width = 'max-content'
    line.after(copy)
    return [line.getBoundingClientRect().width, copy.getBoundingClientRect().width]
  })
  expect(Math.abs(coloured! - plain!)).toBeLessThan(1)
})
