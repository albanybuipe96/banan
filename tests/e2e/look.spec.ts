import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, practiceOverflow } from './support'

const settings = (page: Page) => page.getByRole('button', { name: 'الإعدادات' }).click()

/** How well what is written stands out from what it is written on, as WCAG counts it. */
const contrast = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const brush = document.createElement('canvas').getContext('2d')!
      const over = (colour: string, under: number[]) => {
        brush.fillStyle = `rgb(${under.join(' ')})`
        brush.fillRect(0, 0, 1, 1)
        brush.fillStyle = colour
        brush.fillRect(0, 0, 1, 1)
        return [...brush.getImageData(0, 0, 1, 1).data.slice(0, 3)]
      }
      const sheets: string[] = []
      for (let one: Element | null = element; one; one = one.parentElement) {
        sheets.unshift(getComputedStyle(one).backgroundColor)
      }
      // the page itself is under them all
      const mist = getComputedStyle(document.body).backgroundColor
      const sheet = sheets.reduce(
        (under, colour) => over(colour, under),
        over(mist, [128, 128, 128]),
      )
      const light = (colour: number[]) => {
        const [r, g, b] = colour.map((value) => {
          const part = value / 255
          return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      }
      const [a, b] = [light(over(getComputedStyle(element).color, sheet)), light(sheet)]
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    })

test('each theme changes the colours, is kept, and stays easy to read', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openAsLearner(page)
  const colours = new Set<string>()
  for (const name of ['الأخضر', 'اللازوردي', 'العنّابي', 'الليلي']) {
    await settings(page)
    await page.getByRole('radio', { name }).click()
    expect(await contrast(page, '.side-panel h3'), name).toBeGreaterThan(4.5)
    expect(await contrast(page, '.side-panel .font-hint'), name).toBeGreaterThan(4.5)
    await page.keyboard.press('Escape')
    for (const part of [
      '.chapter h2',
      '.lesson-part.current',
      '.next-name',
      '.next-step .primary',
    ]) {
      expect(await contrast(page, part), `${name}: ${part}`).toBeGreaterThan(4.5)
    }
    colours.add(
      await page
        .locator('.chapter h2')
        .first()
        .evaluate((one) => getComputedStyle(one).color),
    )
    await openPart(page, 1, 0)
    // the keyboard keeps its own
    await expect(page.locator('.key.next')).toHaveCSS('color', 'rgb(246, 248, 242)')
    await page.keyboard.press('Escape')
  }
  expect(colours.size).toBe(4)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
})

const DONE = Array.from({ length: 35 }, (_, index) => index + 1).flatMap((n) =>
  ['keys', 'words', 'sentences', 'paragraphs', 'essays'].map((kind) => `${n}-${kind}`),
)
for (const size of [
  { width: 1440, height: 820 },
  { width: 1000, height: 670 },
]) {
  test(`the largest text fits everywhere: ${size.width} × ${size.height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize(size)
    await openAsLearner(page, DONE)
    await openPart(page, 9, 1)
    const usual = await page
      .locator('.practice-line')
      .evaluate((line) => parseFloat(getComputedStyle(line).fontSize))
    await page.keyboard.press('Escape')
    await settings(page)
    await page.getByRole('radio', { name: 'أكبر' }).click()
    await page.keyboard.press('Escape')
    for (const [lesson, part] of [
      [9, 1],
      [20, 1],
      [23, 1],
      [25, 1],
      [28, 0],
      [30, 0],
      [32, 0],
      [35, 0],
    ] as const) {
      await openPart(page, lesson, part)
      expect(await practiceOverflow(page), `${lesson}`).toEqual([])
      if (lesson === 9) {
        const large = await page
          .locator('.practice-line')
          .evaluate((line) => parseFloat(getComputedStyle(line).fontSize))
        expect(large / usual).toBeCloseTo(size.height > 800 ? 1.22 : 1.06, 1)
      }
      await page.keyboard.press('Escape')
    }
  })
}

test('a long line is written smaller, never on two lines', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openAsLearner(page, DONE)
  await settings(page)
  await page.getByRole('radio', { name: 'أكبر' }).click()
  await page.keyboard.press('Escape')
  for (const [width, height] of [
    [1440, 820],
    [1000, 670],
    [1100, 900],
  ] as const) {
    await page.setViewportSize({ width, height })
    await openPart(page, 20, 1)
    const { letters, length, lines } = await page.locator('.practice-line').evaluate((line) => {
      const letters = line.textContent!.length
      const length = Number(line.style.getPropertyValue('--length'))
      // the longest there can be, whatever this practice drew
      const longest = 'سلام علـى أهل الدار من شيخ صالح، '.repeat(3).slice(0, 52)
      line.replaceChildren(longest)
      line.style.setProperty('--length', '52')
      const { fontSize, lineHeight } = getComputedStyle(line)
      return { letters, length, lines: line.clientHeight / parseFloat(lineHeight || fontSize) }
    })
    expect(length).toBe(letters)
    expect(Math.round(lines), `${width} × ${height}`).toBe(1)
    await page.keyboard.press('Escape')
  }
})

test('the marks of mastery are said where they are chosen, and in the help', async ({ page }) => {
  await openAsLearner(page)
  await settings(page)
  await page.getByRole('radio', { name: 'أشدّ' }).click()
  await expect(page.getByRole('dialog')).toContainText('دقّة ٩٧٪ وسرعة ١٨ كلمة/د')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'الـمساعدة' }).click()
  await expect(page.getByRole('dialog')).toContainText('تبلغ دقّة ٩٧٪ مرّتين، وفي الكلمات سرعة ١٨')
})

test('the web version is one file, with its icon inside it', async ({ page }) => {
  await openAsLearner(page)
  const outside = await page.evaluate(() =>
    [...document.querySelectorAll('[href], [src]')]
      .map((one) => one.getAttribute('href') ?? one.getAttribute('src')!)
      .filter((address) => !/^(data:|blob:|#|https?:|mailto:)/.test(address)),
  )
  expect(outside).toEqual([])
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /^data:image\/png/)
})
