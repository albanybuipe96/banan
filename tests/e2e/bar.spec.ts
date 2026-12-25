import { expect, test } from '@playwright/test'
import { openAsLearner, openPart, pressNext } from './support'

test('the bar stays in place where the page scrolls: in a small window', async ({ page }) => {
  await page.setViewportSize({ width: 860, height: 560 })
  await openAsLearner(page)
  const bar = page.locator('.app-header')
  const before = await bar.boundingBox()
  await page.mouse.wheel(0, 900)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200)
  expect(await bar.boundingBox()).toEqual(before)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('every icon opens its own panel, which Esc, ✕ and the page behind all close', async ({
  page,
}) => {
  await openAsLearner(page)
  const panel = page.getByRole('dialog')
  const icons = page.locator('.header-icon')
  await expect(icons).toHaveCount(6)
  const closings = [
    () => page.keyboard.press('Escape'),
    () => page.getByRole('button', { name: 'إغلاق' }).click(),
    () => page.mouse.click(1200, 600),
  ]
  for (let index = 0; index < 6; index++) {
    const name = await icons.nth(index).getAttribute('aria-label')
    await icons.nth(index).click()
    await expect(panel.locator('h2')).toHaveText(name!)
    await closings[index % 3]!()
    await expect(panel).toBeHidden()
    await expect(icons.nth(index)).toBeFocused()
  }
})

test('an open panel has the keyboard: nothing is typed behind it', async ({ page }) => {
  await openAsLearner(page)
  await openPart(page, 1, 0)
  await pressNext(page)
  await page.getByRole('button', { name: 'الـمساعدة' }).click()
  await page.keyboard.press('KeyQ')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  // Esc closed the panel only, and the practice goes on as it was
  await expect(page.locator('.practice-page')).toBeVisible()
  await expect(page.locator('.practice-stats dd').first()).toHaveText('١٠٠٪')
  await pressNext(page)
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('the keyboard is changed in the settings, and the name in the account', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await page.getByRole('button', { name: 'ويندوز' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'سعاد' }).click()
  await page.getByRole('button', { name: 'تعديل' }).click()
  await expect(page.getByRole('button', { name: 'ويندوز' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('الاسم').fill('سعاد بنت عمر')
  await page.getByRole('button', { name: 'حفظ' }).click()
  await expect(page.locator('.header-account')).toHaveText('سعاد بنت عمر')
})

test('removing the learner from the account leads to the welcome', async ({ page }) => {
  await openAsLearner(page)
  await openPart(page, 1, 0)
  await page.getByRole('button', { name: 'سعاد' }).click()
  await page.getByRole('button', { name: 'تعديل' }).click()
  await page.getByRole('button', { name: 'حذف' }).click()
  await page.getByRole('button', { name: 'نعم، احذفه' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.locator('h1')).toHaveText('مرحبًا بك في بَنان')
  // and the next learner starts at the path, not in the practice left behind
  await page.getByLabel('الاسم').fill('خالد')
  await page.keyboard.press('Enter')
  await expect(page.locator('.path-page')).toBeVisible()
})

test('the hands and the Latin letters are hidden in the settings, and stay so', async ({
  page,
}) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  for (const name of ['إظهار اليدين', 'الـحروف اللاتينية']) {
    const choice = page.getByRole('switch', { name })
    await expect(choice).toHaveAttribute('aria-checked', 'true')
    await choice.click()
    await expect(choice).toHaveAttribute('aria-checked', 'false')
  }
  await page.reload()
  await openPart(page, 1, 0)
  await expect(page.locator('.keyboard')).toBeVisible()
  await expect(page.locator('.hands')).toHaveCount(0)
  await expect(page.locator('[data-code="KeyF"]')).toHaveText('ب')
})
