import { expect, test, type Page } from '@playwright/test'
import { openAsLearner } from './support'

const DAY = 86_400_000

/** Practices on three days, one of them long ago; ل is often missed. */
async function openWithRecords(page: Page, mastered: string[] = []) {
  await openAsLearner(page, mastered)
  await page.evaluate((day) => {
    const saved = JSON.parse(localStorage.getItem('banan-v1')!)
    const at = (days: number) => new Date(Date.now() - days * day)
    const local = (date: Date) => new Date(+date - date.getTimezoneOffset() * 60_000).toISOString()
    const attempts = [
      [40, 0.8, 10],
      [2, 0.92, 14],
      [0, 0.98, 22],
    ].map(([days, accuracy, speed]) => ({
      learnerId: 'a',
      part: '2-words',
      accuracy,
      speed,
      at: at(days!).toISOString(),
    }))
    saved.attempts.push(...attempts)
    saved.keyDays = [
      ['ا', 0],
      ['ل', 8],
    ].map(([character, slips]) => ({
      learnerId: 'a',
      character,
      day: local(at(0)).slice(0, 10),
      presses: 20,
      slips,
      time: 8000,
    }))
    localStorage.setItem('banan-v1', JSON.stringify(saved))
  }, DAY)
  await page.reload()
  await page.getByRole('button', { name: 'تقدّمك' }).click()
}

test('before the first practice, the progress says how it begins', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'تقدّمك' }).click()
  await expect(page.getByRole('dialog')).toContainText('تدرّب مرّة')
  await expect(page.locator('.day-chart')).toHaveCount(0)
})

test('speed and accuracy are shown by day, for the period chosen', async ({ page }) => {
  await openWithRecords(page)
  const speed = page.locator('.day-chart').first()
  await expect(speed.locator('.chart-point')).toHaveCount(2)
  await expect(speed.locator('figcaption b')).toHaveText('٢٢ كلمة/د')
  // the day before is to the right
  const xs = await speed
    .locator('.chart-point')
    .evaluateAll((points) => points.map((point) => point.getBoundingClientRect().x))
  expect(xs[0]).toBeGreaterThan(xs[1]!)
  await speed.locator('svg').focus()
  await page.keyboard.press('ArrowRight')
  await expect(speed.locator('figcaption b')).toHaveText('١٤ كلمة/د')
  await speed.locator('.chart-point').nth(1).hover()
  await expect(speed.locator('figcaption b')).toHaveText('٢٢ كلمة/د')
  await page.getByRole('radio', { name: 'منذ البداية' }).click()
  await expect(speed.locator('.chart-point')).toHaveCount(3)
  await expect(page.locator('.progress-facts dd').first()).toHaveText('٣')
})

test('each key shows how it goes, and the weak ones are practised from here', async ({ page }) => {
  await openWithRecords(page, ['1-keys'])
  const key = (code: string) => page.locator(`.key-map [data-code="${code}"]`)
  await expect(key('KeyG')).toHaveClass(/level-3/)
  await expect(key('KeyH')).toHaveClass(/level-0/)
  await expect(key('KeyQ')).toHaveClass(/level-none/)
  const colour = (code: string) => key(code).evaluate((e) => getComputedStyle(e).backgroundColor)
  expect(await colour('KeyG')).toBe('rgb(224, 138, 123)')
  await key('KeyG').hover()
  await expect(page.locator('.key-detail')).toContainText('الدقّة ٦٠٪، زمن الضغطة ٠٫٤ ث، الضغطات ٢٠')
  await page.locator('.key-map').getByRole('radio', { name: 'السرعة' }).click()
  await expect(key('KeyG')).toHaveClass(/level-0/)
  await page.getByText('الأرقام في جدول').click()
  await expect(page.getByRole('row', { name: /ل ٢٠/ })).toBeVisible()
  await page.getByRole('button', { name: 'تدرّب عليها' }).last().click()
  await expect(page.locator('.practice-page h1')).toHaveText('مفاتيح تحتاج إلـىٰ عناية')
})

test('the panel is never wider than its window', async ({ page }) => {
  await openWithRecords(page)
  for (const width of [1440, 1000, 700]) {
    await page.setViewportSize({ width, height: 700 })
    const over = () =>
      page.getByRole('dialog').evaluate((panel) => panel.scrollWidth - panel.clientWidth)
    await expect.poll(over, String(width)).toBe(0)
  }
})
