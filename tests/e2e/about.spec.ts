import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { openAsLearner } from './support'

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }

test('«حول بَنان» opens from the name in the bar, before there is a learner too', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('.app-brand').click()
  const about = page.locator('.about')
  await expect(page.getByRole('dialog').locator('h2')).toHaveText('حول بَنان')
  await expect(about).toContainText(`الإصدار ${version}`)
  await expect(about.locator('.institute-logo')).toBeVisible()
  await expect(about.getByRole('link')).toHaveAttribute('href', 'https://isnaadinstitute.org')
  await expect(about.locator('img')).toHaveJSProperty('naturalWidth', 224)
  await expect(about).toContainText('في هٰذا الـمتصفّح وحده')
})

test('the help leads to it, from its top', async ({ page }) => {
  await openAsLearner(page)
  await page.setViewportSize({ width: 860, height: 460 })
  await page.getByRole('button', { name: 'الـمساعدة' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'حول بَنان' }).click()
  await expect(page.locator('.about img')).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('it names every font that the app has', async ({ page }) => {
  await page.goto('/')
  await page.locator('.app-brand').click()
  const named = (await page.locator('.about-fonts').innerText()).split(', ')
  const licences = readdirSync('src/assets/fonts').filter((name) => name.startsWith('OFL-'))
  const has = licences.map((name) => name.slice('OFL-'.length, -'.txt'.length))
  expect(named.map((name) => name.toLowerCase().replaceAll(' ', '-'))).toEqual(has.sort())
})
