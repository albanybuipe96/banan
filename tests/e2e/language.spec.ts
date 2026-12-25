import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, practiceOverflow, typeToTheEnd } from './support'

const inEnglish = async (page: Page) => {
  await page.locator('.header-icon').nth(6).click()
  await page.getByText('English', { exact: true }).click()
}

test('the language changes at once, and is kept', async ({ page }) => {
  await openAsLearner(page, ['1-keys'])
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await inEnglish(page)
  await expect(page.locator('.side-panel h2')).toHaveText('Settings')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible()
  // no word of the interface is still Arabic, but for the name of the app and the learner's own
  const left = await page.evaluate(() => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const words: string[] = []
    while (walk.nextNode()) {
      const node = walk.currentNode
      const isOwn = node.parentElement?.closest('[dir="rtl"], .app-header, script, style')
      if (!isOwn && /[\u0621-\u064a٠-٩]{2}/.test(node.textContent ?? ''))
        words.push(node.textContent!)
    }
    return words
  })
  expect(left).toEqual([])
})

test('Arabic is still typed from the right in English', async ({ page }) => {
  await openAsLearner(page)
  await inEnglish(page)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.locator('.practice-line')).toHaveCSS('direction', 'rtl')
  // the arrow back points the way English goes back
  await expect(page.locator('.header-back .app-icon')).toHaveCSS(
    'transform',
    'matrix(-1, 0, 0, 1, 0, 0)',
  )
  await typeToTheEnd(page)
  await expect(page.getByText('Well done! Once more and it is mastered')).toBeVisible()
})

for (const [width, height] of [
  [1440, 820],
  [1000, 670],
] as const)
  test(`everything fits in English at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await openAsLearner(page)
    await inEnglish(page)
    const overflow = () =>
      page.evaluate(() => {
        const { scrollWidth, clientWidth, scrollHeight, clientHeight } = document.documentElement
        return [scrollWidth - clientWidth, scrollHeight - clientHeight]
      })
    await page.keyboard.press('Escape')
    expect(await overflow()).toEqual([0, 0])
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll('.app-main button, .app-main h2, .app-main h3')]
        .filter((part) => part.scrollWidth > part.clientWidth + 1)
        .map((part) => part.textContent),
    )
    expect(cut).toEqual([])
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await expect(page.locator('.practice-line')).toBeVisible()
    expect(await practiceOverflow(page)).toEqual([])
  })
