import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, practiceOverflow, pressNext, typeToTheEnd } from './support'

const open = (page: Page) => page.getByRole('button', { name: 'نصوصي' }).click()

async function add(page: Page, text: string, title = '') {
  await page.getByRole('button', { name: 'إضافة نص' }).click()
  await page.getByLabel('النص', { exact: true }).fill(text)
  await page.getByLabel('العنوان').fill(title)
  await page.getByRole('button', { name: 'حفظ' }).click()
}

test('a pasted text is typed without its marks, or with them when asked', async ({ page }) => {
  await openAsLearner(page)
  await open(page)
  await page.getByRole('button', { name: 'إضافة نص' }).click()
  await page.getByRole('button', { name: 'حفظ' }).click()
  await expect(page.getByRole('alert')).toHaveText('الصق نصًا عربيًا أولًا.')
  await page.getByRole('button', { name: 'إلغاء' }).click()
  await add(page, 'العِلْمُ نُورٌ')
  await page.locator('.own-text').click()
  await expect(page.locator('.practice-line')).toHaveText('العلم نور')
  await typeToTheEnd(page)
  await expect(page.locator('h1')).toHaveText('أتممتَ النص')

  await page.reload()
  await open(page)
  await expect(page.locator('.own-text small')).toHaveText('أتممتَه')
  await page.getByRole('switch', { name: 'كتابته بالتشكيل والتطويل' }).click()
  await page.locator('.own-text').click()
  await expect(page.locator('.practice-line')).toHaveText('العِلْمُ نُورٌ')
  await typeToTheEnd(page)
  await expect(page.locator('h1')).toHaveText('أتممتَ النص')
})

test('a long text goes on from where it was left, and is changed and removed', async ({ page }) => {
  await openAsLearner(page)
  await open(page)
  await add(page, Array.from({ length: 300 }, (_, i) => `سطر ${i}`).join('\n'), 'درس')
  await page.locator('.own-text').click()
  await expect(page.locator('.practice-stats')).toContainText('١ من ٥')
  for (let i = 0; i < 6; i++) await pressNext(page)
  const typed = await page.locator('.run-typed').textContent()
  await page.keyboard.press('Escape')
  await open(page)
  await expect(page.locator('.own-text small')).toHaveText('أكمِل من حيث وقفتَ')
  await page.locator('.own-text').click()
  await expect(page.locator('.run-typed')).toHaveText(typed!)
  await typeToTheEnd(page)
  await expect(page.locator('h1')).toHaveText('أحسنتَ!')
  const first = await page.evaluate(() => localStorage.getItem('banan-v1')!)
  expect(JSON.parse(first).texts[0].place).toBeGreaterThan(100)
  await page.keyboard.press('Enter')
  await expect(page.locator('.practice-line')).not.toContainText('سطر 0')
  await page.keyboard.press('Escape')

  await open(page)
  await page.getByRole('button', { name: 'تعديل درس' }).click()
  await page.getByRole('button', { name: 'إزالة النص' }).click()
  await expect(page.locator('.text-form')).toContainText('أتزيل «درس»')
  await page.getByRole('button', { name: 'إزالة النص' }).click()
  await expect(page.locator('.own-texts')).toHaveCount(0)
})

test('its pages fit the window, even with every mark', async ({ page }) => {
  await openAsLearner(page)
  await open(page)
  const text = Array.from({ length: 80 }, () => 'وَيَتَعَلَّمُونَ الـمَسْأَلَةَ').join(' ')
  await add(page, text)
  await page.getByRole('switch').click()
  for (const size of [
    { width: 1440, height: 820 },
    { width: 1000, height: 670 },
  ]) {
    await page.setViewportSize(size)
    if (await page.getByRole('dialog').isHidden()) await open(page)
    await page.locator('.own-text').click()
    expect(await practiceOverflow(page), JSON.stringify(size)).toEqual([])
  }
})
