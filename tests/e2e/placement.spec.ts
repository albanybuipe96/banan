import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, practiceOverflow } from './support'

/** Types the line on the screen by what its letters are, as one who knows them does. */
async function typeLine(page: Page) {
  const keys: Record<string, string> = await page.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll('.key[data-code]')].flatMap((key) => {
        const code = key.getAttribute('data-code')!
        const text = (part: string) => key.querySelector(`.key-${part}`)?.textContent.trim() ?? ''
        return [
          [text('shift'), `Shift+${code}`],
          [text('main'), code],
        ].filter(([character]) => character)
      }),
    ),
  )
  const line = await page.locator('.practice-line').innerText()
  for (const character of line) {
    await page.keyboard.press(character === ' ' ? 'Space' : keys[character]!)
  }
}

test('one who can type starts further on, and what is before is open', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'اختبر مستواك' }).click()
  await expect(page.locator('.practice-stats')).toContainText('١ من ٧')
  // it shows neither the key nor the hands
  await expect(page.locator('.key.next, .hands')).toHaveCount(0)
  await typeLine(page)
  await expect(page.locator('.practice-stats')).toContainText('٢ من ٧')
  await typeLine(page)
  await expect(page.locator('.practice-stats')).toContainText('٣ من ٧')
  await page.keyboard.press('KeyQ')
  await typeLine(page)
  await page.getByRole('button', { name: 'أكتفي بهٰذا' }).click()
  await expect(page.locator('h1')).toHaveText('مكانك في الـمسار')
  await expect(page.locator('.placement-lesson')).toContainText('الدرس ١٦')
  await page.keyboard.press('Enter')
  await expect(page.locator('.next-name')).toContainText('الدرس ١٦')
  await page.reload()
  await expect(page.locator('.next-name')).toContainText('الدرس ١٦')
  await expect(page.locator('.placement-offer')).toHaveCount(0)
  await openPart(page, 9, 0)
  await expect(page.locator('.practice-page h1')).toContainText('الدرس ٩')
})

test('the place may be refused, and the test taken again from the account', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'سعاد' }).click()
  await page.getByRole('button', { name: 'اختبار تحديد الـمستوى' }).click()
  await typeLine(page)
  await page.getByRole('button', { name: 'أكتفي بهٰذا' }).click()
  // nothing of the second line was typed: the place is its first lesson
  await expect(page.locator('.placement-lesson')).toContainText('الدرس ٦')
  await page.getByRole('button', { name: 'لا، أبقىٰ حيث أنا' }).click()
  await expect(page.locator('.next-name')).toContainText('الدرس ١')
})

test('every step fits its window', async ({ page }) => {
  await openAsLearner(page)
  for (const size of [
    { width: 1440, height: 820 },
    { width: 1000, height: 670 },
  ]) {
    await page.setViewportSize(size)
    expect(
      await page.locator('.next-step').evaluate((e) => e.scrollHeight - e.clientHeight),
    ).toBeLessThanOrEqual(1)
    await page.getByRole('button', { name: 'سعاد' }).click()
    await page.getByRole('button', { name: 'اختبار تحديد الـمستوى' }).click()
    for (let step = 0; step < 7; step++) {
      expect(await practiceOverflow(page), `${size.width}, ${step}`).toEqual([])
      await typeLine(page)
      if (step < 6)
        await expect(page.locator('.practice-stats')).toContainText(`${'٢٣٤٥٦٧'[step]} من ٧`)
    }
    await expect(page.locator('.placement-lesson')).toContainText('الدرس ٣٤')
    await page.keyboard.press('Escape')
  }
})
