import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, typeToTheEnd } from './support'

const LETTERS = Array.from({ length: 15 }, (_, i) => [`${i + 1}-keys`, `${i + 1}-words`]).flat()

const show = async (page: Page) => {
  await page.locator('.header-icon').nth(3).click()
  await page.locator('.certificates .primary').click()
}
/** How many sheets a PDF has, and the size of the first in points. */
function sheetsOf(pdf: Buffer) {
  const text = pdf.toString('latin1')
  const [, width, height] = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/.exec(text)!
  return {
    count: text.match(/\/Type\s*\/Page\b/g)!.length,
    width: Math.round(Number(width)),
    height: Math.round(Number(height)),
  }
}

test('the last lesson of a stage brings its certificate, which leads back to the result', async ({
  page,
}) => {
  await openAsLearner(page, LETTERS.slice(0, -1))
  await openPart(page, 15, 1)
  await typeToTheEnd(page)
  await expect(page.locator('.result-certificate')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await typeToTheEnd(page)
  await expect(page.locator('.result-certificate')).toContainText('ونلتَ شهادة «الـحروف»')
  await page.getByRole('button', { name: 'عرض الشهادة' }).click()
  await expect(page.locator('.certificate-name')).toHaveText('سعاد')
  await page.keyboard.press('Escape')
  await expect(page.locator('.result-page')).toBeVisible()
})

test('the panel has a certificate for each stage, or how far it is', async ({ page }) => {
  await openAsLearner(page, [...LETTERS, '16-keys', '16-words'])
  await page.locator('.header-icon').nth(3).click()
  await expect(page.locator('.certificates li')).toHaveCount(7)
  await expect(page.locator('.certificates .earned')).toHaveCount(1)
  await expect(page.locator('.certificates li').nth(1)).toContainText('أتقنتَ ١ من ٨ من دروسها')
  await page.getByRole('button', { name: 'عرض الشهادة' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.locator('.certificate')).toContainText('معهد الإسناد')
  // the institute's logo stands at its head, between the basmala and its name
  const tops = await page
    .locator('.certificate-words > *')
    .evaluateAll((parts) => parts.slice(0, 3).map((part) => part.getAttribute('class')))
  expect(tops[1]).toBe('institute-logo')
  const logo = (await page.locator('.institute-logo').boundingBox())!
  expect(logo.height).toBeGreaterThan(40)
  await expect(page.locator('.certificate')).toContainText('بدقّة ١٠٠٪')
  await page.getByRole('button', { name: 'العودة إلـىٰ الـمسار' }).click()
  await expect(page.locator('.path-page')).toBeVisible()
})

test('it prints alone, on one A4 sheet, in every theme', async ({ page }) => {
  await openAsLearner(page, LETTERS)
  for (const theme of ['green', 'night']) {
    await page.evaluate((theme) => {
      const saved = JSON.parse(localStorage.getItem('banan-v1')!)
      saved.learners[0].choices.theme = theme
      localStorage.setItem('banan-v1', JSON.stringify(saved))
    }, theme)
    await page.reload()
    await show(page)
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    expect(sheetsOf(pdf)).toEqual({ count: 1, width: 842, height: 595 })
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.app-header')).toBeHidden()
    await expect(page.locator('.page-actions')).toBeHidden()
    await expect(page.locator('.certificate')).toHaveCSS('color', 'rgb(23, 37, 31)')
    await page.emulateMedia({ media: 'screen' })
  }
})

test('its words keep inside the frame, with a long name and in English', async ({ page }) => {
  const NAMES = [
    'أبو عبد الرحمٰن محمد ناصر الدين بن نوح نجاتي بن آدم الألباني',
    'Mu',
    'W'.repeat(40),
  ]
  await openAsLearner(page, LETTERS)
  for (const [width, height] of [
    [1440, 900],
    [1000, 670],
  ] as const) {
    await page.setViewportSize({ width, height })
    for (const language of ['ar', 'en']) {
      for (const name of NAMES) {
        await page.evaluate(
          ([language, name]) => {
            const saved = JSON.parse(localStorage.getItem('banan-v1')!)
            Object.assign(saved.learners[0], { name })
            saved.learners[0].choices.language = language
            localStorage.setItem('banan-v1', JSON.stringify(saved))
          },
          [language, name] as const,
        )
        await page.reload()
        await show(page)
        const problems = await page.evaluate(() => {
          const box = (selector: string) =>
            document.querySelector(selector)!.getBoundingClientRect()
          const [words, name, actions] = ['.certificate-words', 'bdi', '.page-actions'].map((one) =>
            box(one === 'bdi' ? '.certificate-name bdi' : one),
          )
          const parts = [...document.querySelector('.certificate-words')!.children]
          const tallest = Math.max(...parts.map((part) => part.getBoundingClientRect().bottom))
          return {
            wide: name!.left < words!.left || name!.right > words!.right,
            tall: tallest > words!.bottom + 1,
            offPage: actions!.bottom > innerHeight,
          }
        })
        expect(problems, `${width} ${language} ${name}`).toEqual({
          ...{ wide: false, tall: false, offPage: false },
        })
      }
    }
  }
})
