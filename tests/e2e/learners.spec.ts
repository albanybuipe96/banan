import { expect, test } from '@playwright/test'
import { openAsLearner, openPart, typeToTheEnd } from './support'

test('a new learner is welcomed, and finds the work again after closing the app', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('مرحبًا بك في بَنان')
  await expect(page.getByLabel('الاسم')).toBeFocused()
  await expect(page.getByRole('button', { name: 'ابدأ' })).toBeDisabled()
  await page.keyboard.type('مريم')
  await page.getByRole('button', { name: 'ويندوز' }).click()
  await page.getByRole('button', { name: 'ابدأ' }).click()

  await expect(page.locator('.lesson-part:enabled')).toHaveCount(1)
  await openPart(page, 1, 0)
  await expect(page.locator('[data-code="KeyV"] .key-main')).toHaveText('ر')
  await typeToTheEnd(page)
  await page.reload()
  await expect(page.locator('.app-header')).toContainText('مريم')
  await expect(page.locator('.lesson-part').first()).toHaveAttribute('title', '١ من ٢')
})

test('mastering a part opens the next one only', async ({ page }) => {
  await openAsLearner(page, ['1-keys'])
  const parts = page.locator('.lesson-part')
  await expect(parts.nth(1)).toBeEnabled()
  await expect(parts.nth(2)).toBeDisabled()
})

test('several learners share the computer; removing one asks first', async ({ page }) => {
  await openAsLearner(page, ['1-keys'])
  await page.getByRole('button', { name: 'سعاد' }).click()
  await page.getByRole('button', { name: 'تغيير الـمتعلّم' }).click()
  await page.getByRole('button', { name: 'متعلّم جديد' }).click()
  await page.getByLabel('الاسم').fill('Yusuf')
  await page.keyboard.press('Enter')
  await expect(page.locator('.lesson-part.mastered')).toHaveCount(0)

  // with two learners, the app asks who is learning
  await page.reload()
  await expect(page.locator('.learner')).toHaveCount(2)
  await expect(page.locator('.learner').first()).toContainText('أتقن ١ من ٥٥')
  await page.getByRole('button', { name: 'تعديل' }).first().click()
  await page.getByRole('button', { name: 'حذف' }).click()
  await page.getByRole('button', { name: 'لا، أبقِه' }).click()
  await page.getByRole('button', { name: 'حذف' }).click()
  await page.getByRole('button', { name: 'نعم، احذفه' }).click()
  await expect(page.locator('.learner')).toHaveCount(1)
  await expect(page.locator('.learner')).toContainText('Yusuf')
})

test('a whole class fits: the list scrolls, not the page', async ({ page }) => {
  await openAsLearner(page)
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('banan-v1')!)
    const [learner] = saved.learners
    for (let i = 0; i < 24; i++) saved.learners.push({ ...learner, id: `n${i}`, name: `طالب ${i}` })
    localStorage.setItem('banan-v1', JSON.stringify(saved))
  })
  await page.reload()
  await expect(page.locator('.learner')).toHaveCount(25)
  const over = await page.evaluate(() => {
    const { scrollHeight, clientHeight } = document.documentElement
    return scrollHeight - clientHeight
  })
  expect(over).toBe(0)
  await page.locator('.learner').last().click()
  await expect(page.locator('.path-page')).toBeVisible()
})
