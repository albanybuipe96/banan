import { expect, test, type Page } from '@playwright/test'
import { openAsLearner } from './support'

const LEARNED = Array.from({ length: 8 }, (_, i) => [`${i + 1}-keys`, `${i + 1}-words`]).flat()
const saved = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('banan-v1')!).learners[0])
const slide = (page: Page, label: string, value: number) =>
  page.getByRole('slider', { name: label }).fill(String(value))

test('each game has its settings, which are kept, and can be put back', async ({ page }) => {
  await openAsLearner(page, LEARNED)
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await page.getByRole('button', { name: 'إعدادات الـمطر' }).click()
  await slide(page, 'السرعة', 60)
  await expect(page.locator('.game-settings .slider b')).toHaveText('٦٠٪')
  const [words, gap] = ['كم كلمة تجتمع', 'كم ثانية بين'].map((name) =>
    page.getByRole('radiogroup', { name }),
  )
  await words!.getByRole('radio', { name: '٣', exact: true }).click()
  await gap!.getByRole('radio', { name: '٠٫٥' }).click()
  expect((await saved(page)).games.rain).toEqual({ speed: 60, words: 3, gap: 0.5 })
  // another game's are its own, and the journey has a speed alone
  await page.getByRole('button', { name: 'إعدادات الرحلة' }).click()
  await expect(page.locator('.game-settings')).toHaveCount(1)
  await expect(page.locator('.game-settings .slider b')).toHaveText('١٠٠٪')
  await expect(page.locator('.game-settings').getByRole('radiogroup')).toHaveCount(0)
  await page.getByRole('button', { name: 'إعدادات الـمطر' }).click()
  await page.getByRole('button', { name: 'أعدها كما كانت' }).click()
  expect((await saved(page)).games.rain).toEqual({ speed: 100, words: null, gap: null })
  await expect(page.getByRole('button', { name: 'أعدها كما كانت' })).toHaveCount(0)
})

test('rain falls as was chosen, also when it is changed during the game', async ({ page }) => {
  await openAsLearner(page, LEARNED)
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await page.getByRole('button', { name: 'إعدادات الـمطر' }).click()
  await page.getByRole('radiogroup').first().getByRole('radio', { name: '١', exact: true }).click()
  await page.getByRole('radiogroup').last().getByRole('radio', { name: '٠٫٥' }).click()
  await page.locator('.game-choice').first().click()
  await page.waitForTimeout(2500)
  await expect(page.locator('.drop')).toHaveCount(1)
  // the game's own bar opens its settings, and the game stands still meanwhile
  await page.getByRole('main').getByRole('button', { name: 'إعدادات الـمطر' }).click()
  await page.getByRole('radiogroup').first().getByRole('radio', { name: '٤', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  await expect(page.locator('.drop')).toHaveCount(4)
})

test('the most words that can be chosen have room in a small window', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 670 })
  await openAsLearner(page, LEARNED)
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('banan-v1')!)
    data.learners[0].games = {
      chain: { speed: 100, words: 5, gap: null },
      memory: { speed: 100, words: 10, gap: 1 },
      race: { speed: 100, words: 10, gap: null },
    }
    data.learners[0].choices.textSize = 'large'
    localStorage.setItem('banan-v1', JSON.stringify(data))
  })
  await page.reload()
  for (const game of [1, 2, 3]) {
    await page.getByRole('button', { name: 'الألعاب' }).click()
    await page.locator('.game-choice').nth(game).click()
    const outside = await page.locator('.game-field').evaluate((field) => {
      const room = field.getBoundingClientRect()
      return [...field.querySelectorAll('p, .track, .time-left')]
        .map((one) => ({ name: one.className, box: one.getBoundingClientRect() }))
        .filter(({ box }) => box.top < room.top - 1 || box.bottom > room.bottom + 1)
        .map(({ name }) => name)
    })
    expect(outside, String(game)).toEqual([])
    await page.keyboard.press('Escape')
  }
})

test('the glass of the lesson cards follows its slider, and is kept', async ({ page }) => {
  await openAsLearner(page, LEARNED)
  const glass = () =>
    page
      .locator('.lesson-card')
      .first()
      .evaluate((card) => {
        const colour = getComputedStyle(card).backgroundColor
        const alpha = /\/ ([\d.]+)\)|, ([\d.]+)\)$/.exec(colour)
        return alpha ? Number(alpha[1] ?? alpha[2]) : 1
      })
  await page.mouse.move(0, 0)
  const usual = await glass()
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await slide(page, 'شفافية بطاقات الدروس', 100)
  await expect.poll(glass).toBeLessThan(usual * 0.2)
  await slide(page, 'شفافية بطاقات الدروس', 0)
  await expect.poll(glass).toBeGreaterThan(0.99)
  await slide(page, 'شفافية بطاقات الدروس', 80)
  expect((await saved(page)).choices.clearness).toBe(80)
  await page.reload()
  await expect.poll(glass).toBeLessThan(usual * 0.6)
})
