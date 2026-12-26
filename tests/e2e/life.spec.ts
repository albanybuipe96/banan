import { expect, test, type Page } from '@playwright/test'
import { openAsLearner } from './support'

// the background is then a picture, which changes only when something is chosen
test.use({ contextOptions: { reducedMotion: 'reduce' } })

const picture = (page: Page) =>
  page.locator('canvas.app-backdrop').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
const choose = (page: Page, what: string, amount: string) =>
  page.getByRole('radiogroup', { name: what }).getByRole('radio', { name: amount }).click()

test('birds and fish come and go as is chosen, and are kept', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  const fish = page.getByRole('radiogroup', { name: 'أسماك في الـماء' })
  // the stars have a sky, but no water
  await expect(fish).toHaveCount(0)
  const stars = await picture(page)
  await choose(page, 'طيور في السماء', 'كثيرة')
  await expect.poll(() => picture(page)).not.toBe(stars)
  await choose(page, 'طيور في السماء', 'بلا')
  await expect.poll(() => picture(page)).toBe(stars)

  await page.getByRole('radio', { name: 'الوادي نهارًا' }).click()
  await expect(fish).toBeVisible()
  await expect.poll(() => picture(page)).not.toBe(stars)
  const valley = await picture(page)
  await choose(page, 'أسماك في الـماء', 'قليلة')
  await expect.poll(() => picture(page)).not.toBe(valley)
  await choose(page, 'طيور في السماء', 'قليلة')
  await page.reload()
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('banan-v1')!).learners[0].choices,
  )
  expect(saved).toMatchObject({ birds: 'few', fish: 'few' })
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await expect(fish.getByRole('radio', { name: 'قليلة' })).toBeChecked()
})
