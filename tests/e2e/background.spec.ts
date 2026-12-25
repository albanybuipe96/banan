import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, pressNext } from './support'

/** What is behind the app, made small enough to compare. */
const picture = (page: Page) =>
  page.locator('.app-backdrop').evaluate((backdrop: HTMLCanvasElement) => {
    const small = document.createElement('canvas')
    small.width = 90
    small.height = 60
    const brush = small.getContext('2d')!
    brush.drawImage(backdrop, 0, 0, 90, 60)
    return [...brush.getImageData(0, 0, 90, 60).data].filter((_, index) => index % 4 !== 3)
  })
const difference = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + Math.abs(value - b[index]!), 0) / a.length
const changeIn = async (page: Page, ms: number) => {
  const before = await picture(page)
  await page.waitForTimeout(ms)
  return difference(before, await picture(page))
}

test('the stars are alive, on the lessons page and while typing, and rest in a game', async ({
  page,
}) => {
  await openAsLearner(page, ['1-keys', '1-words', '2-keys', '2-words', '3-keys', '3-words'])
  expect(await changeIn(page, 700)).toBeGreaterThan(0.2)
  await openPart(page, 1, 0)
  expect(await changeIn(page, 700)).toBeGreaterThan(0.2)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await page.locator('.games button').first().click()
  await expect(page.locator('.app-backdrop')).toBeHidden()
})

test('typing turns the stars faster than they turn by themselves', async ({ page }) => {
  // the page's time is the test's, so that a slow computer sees as much of it as a quick one
  await page.clock.install()
  await openAsLearner(page)
  await openPart(page, 1, 0)
  await page.locator('.key.next').waitFor()
  await page.clock.pauseAt(new Date(Date.now() + 60_000))
  const changeAfter = async (work: () => Promise<void>) => {
    const before = await picture(page)
    await work()
    await page.clock.runFor(600)
    return difference(before, await picture(page))
  }
  const resting = await changeAfter(async () => {})
  const typing = await changeAfter(async () => {
    for (let i = 0; i < 8; i++) await pressNext(page)
  })
  expect(typing).toBeGreaterThan(resting * 1.15)
})

test('with little motion the background is a picture', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openAsLearner(page)
  expect(await changeIn(page, 600)).toBe(0)
})

test('another is chosen in the settings, and stays; the glass is whiter where it is dim', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openAsLearner(page)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  const seen = [await picture(page)]
  const glass = () =>
    page
      .locator('.chapter')
      .first()
      .evaluate((one) => getComputedStyle(one).backgroundColor)
  const bright = await glass()
  for (const name of ['فجرًا', 'نهارًا', 'غروبًا', 'ليلًا']) {
    await page.getByRole('radio', { name }).click()
    const now = await picture(page)
    for (const other of seen) expect(difference(now, other), name).toBeGreaterThan(10)
    seen.push(now)
  }
  expect(await glass()).not.toBe(bright)
  await page.reload()
  await expect(page.locator('.path-page')).toBeVisible()
  // the clouds and stars have moved, but it is the night still
  const now = await picture(page)
  const nearest = seen.map((one) => difference(now, one))
  expect(nearest.indexOf(Math.min(...nearest))).toBe(4)
})
