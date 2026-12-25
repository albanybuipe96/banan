import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, practiceOverflow } from './support'

const FAMILIES = [
  ...['Amiri', 'Aref Ruqaa', 'IBM Plex Sans Arabic', 'El Messiri', 'Katibeh', 'Scheherazade New'],
  ...['Noto Kufi Arabic', 'Reem Kufi', 'Noto Naskh Arabic', 'Markazi Text', 'Alkalami', 'Ruwudu'],
]
/** Every part before the essays. */
const DONE = Array.from({ length: 33 }, (_, index) =>
  ['keys', 'words', 'sentences', 'paragraphs'].map((kind) => `${index + 1}-${kind}`),
).flat()

const fontOf = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => getComputedStyle(element).fontFamily.split(',')[0]!.replaceAll('"', ''))

async function choose(page: Page, use: string, family: string) {
  await page.getByRole('button', { name: new RegExp(`^${use}:`) }).click()
  await page.getByRole('option', { name: family, exact: true }).click()
}

test('the fonts are chosen in the settings, but the keyboard keeps its own', async ({ page }) => {
  await openAsLearner(page)
  await openPart(page, 1, 0)
  const keys = [await fontOf(page, '.key-main'), await fontOf(page, '.key-latin')]
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await choose(page, 'خط النصوص', 'Katibeh')
  await choose(page, 'خط الواجهة', 'El Messiri')
  await page.reload()
  await expect(page.locator('.chapter h2').first()).toBeVisible()
  expect(await fontOf(page, '.chapter h2')).toBe('El Messiri')
  expect(await fontOf(page, '.lesson-part')).toBe('El Messiri')
  await openPart(page, 1, 0)
  expect(await fontOf(page, '.practice-line')).toBe('Katibeh')
  expect([await fontOf(page, '.key-main'), await fontOf(page, '.key-latin')]).toEqual(keys)
})

test('Escape closes the list of fonts, and then the settings', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await page.getByRole('button', { name: /^خط النصوص:/ }).click()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(page.locator('dialog[open]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

for (const size of [
  { width: 1440, height: 820 },
  { width: 1000, height: 670 },
]) {
  test(`every font fits its place: ${size.width} × ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    await openAsLearner(page, DONE)
    const show = (family: string) =>
      page.evaluate(async (name) => {
        for (const use of ['letters', 'text', 'title']) {
          document.documentElement.style.setProperty(`--font-${use}`, `'${name}', sans-serif`)
        }
        await Promise.all(
          [400, 700].map((weight) => document.fonts.load(`${weight} 20px '${name}'`, 'ب')),
        )
      }, family)
    const cutOff = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.next-step, .chapter, .lesson-title, .path-pages button')]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .concat(
            [...document.querySelectorAll('.next-step, .chapter')].filter(
              (e) => e.scrollHeight > e.clientHeight + 1,
            ),
          )
          .map((e) => `${e.className}: ${e.textContent.slice(0, 40)}`),
      )
    for (const family of FAMILIES) {
      await show(family)
      for (const tab of [0, 1]) {
        await page.locator('.path-pages button').nth(tab).click()
        expect(await cutOff(), `${family}, ${tab}`).toEqual([])
      }
    }
    for (const lesson of [25, 30, 34]) {
      await openPart(page, lesson, 0)
      for (const family of FAMILIES) {
        await show(family)
        expect(await practiceOverflow(page), `${family}, ${lesson}`).toEqual([])
      }
      await page.keyboard.press('Escape')
    }
  })
}
