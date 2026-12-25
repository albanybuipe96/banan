import { expect, test } from '@playwright/test'
import { openAsLearner, openPart, practiceOverflow, pressNext, typeToTheEnd } from './support'

/** Every part before this lesson. */
const before = (lesson: number) =>
  Array.from({ length: lesson - 1 }, (_, index) => [
    `${index + 1}-keys`,
    `${index + 1}-words`,
  ]).flat()

test('the path shows fifteen lessons and leads to the next step', async ({ page }) => {
  await openAsLearner(page, before(6))
  await expect(page.locator('.lesson-card')).toHaveCount(25)
  await expect(page.locator('.lesson-card.locked')).toHaveCount(19)
  await page.getByRole('button', { name: 'ابدأ الدرس' }).click()
  await expect(page.locator('.practice-page h1')).toContainText('الدرس ٦')
})

test('where Apple has the letters, ى asks for Shift with the other hand', async ({ page }) => {
  await openAsLearner(page, before(11), 'mac-apple')
  await openPart(page, 11, 0)
  // «خخخخ خى»: ى is the seventh
  for (let i = 0; i < 6; i++) await pressNext(page)
  await expect(page.locator('.key.next .key-shift')).toHaveText('ى')
  await expect(page.locator('.key.next')).toHaveAttribute('data-code', 'KeyD')
  await expect(page.locator('[data-code="ShiftRight"]')).toHaveClass(/held/)
  await expect(page.locator('.finger-tip')).toContainText('Shift')
  await page.keyboard.press('KeyD')
  await expect(page.locator('.key.wrong')).toHaveCount(1)
  await pressNext(page)
  await expect(page.locator('.key.wrong')).toHaveCount(0)
})

test('on Windows, ذ is left of 1', async ({ page }) => {
  await openAsLearner(page, before(14), 'windows')
  await openPart(page, 14, 0)
  await expect(page.locator('.key.next')).toHaveAttribute('data-code', 'Backquote')
})

test('a missed letter gets its own practice, and goes when it is better', async ({ page }) => {
  await openAsLearner(page)
  await openPart(page, 1, 0)
  // five slips in about fifty presses: well over one in twenty, and well under after the review
  for (let slips = 0; await page.locator('.practice-page').isVisible();) {
    const isTa = (await page.locator('.key.next').getAttribute('data-code')) === 'KeyJ'
    if (isTa && slips++ < 5) await page.keyboard.press('KeyQ')
    await pressNext(page)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.review .weak-keys')).toHaveText('ت')
  await page.getByRole('button', { name: 'تدرّب عليها' }).click()
  await expect(page.locator('.practice-page h1')).toHaveText('مفاتيح تحتاج إلـىٰ عناية')
  await typeToTheEnd(page)
  await expect(page.locator('.result-page h1')).toHaveText('أحسنتَ! تحسّنت هٰذه الـمفاتيح')
  await page.keyboard.press('Enter')
  await expect(page.locator('.path-page')).toBeVisible()
  await expect(page.locator('.review')).toHaveCount(0)
})

test('signs can be typed to the end as the keyboard shows, on both keyboards', async ({ page }) => {
  // hamza words, phrases, numbers, tashkīl (every lesson is typed in the store's unit tests)
  for (const [layout, lesson, part] of [
    ['mac', 17, 1],
    ['mac-apple', 17, 1],
    ['windows', 20, 1],
    ['windows', 23, 0],
    ['mac', 25, 1],
  ] as const) {
    await openAsLearner(page, before(26), layout)
    await openPart(page, lesson, part)
    await typeToTheEnd(page)
    await expect(page.locator('.practice-stats dd').first()).toHaveText('١٠٠٪')
  }
})

test('a sign is called by its name, and a mark is shown on its letter', async ({ page }) => {
  await openAsLearner(page, before(24))
  await openPart(page, 20, 0)
  await pressNext(page)
  await pressNext(page)
  await expect(page.locator('.finger-tip')).toContainText('التالي: الفاصلة ،')
  await page.keyboard.press('Escape')
  await openPart(page, 24, 0)
  await pressNext(page)
  await expect(page.locator('.finger-tip')).toContainText('الفتحة ـ\u064e')
  await expect(page.locator('.run-next')).toHaveText('ب\u064e')
  // the marks have room: the line is taller than one without them
  await expect(page.locator('.practice-line')).toHaveClass(/vowelled/)
})

test('the practice page fits its window, even with tashkīl and all the keys', async ({ page }) => {
  await openAsLearner(page, before(26))
  await openPart(page, 25, 1)
  for (const size of [
    { width: 1440, height: 900 },
    { width: 1280, height: 720 },
    // the smallest the desktop window can be, less its title bar
    { width: 1000, height: 670 },
  ]) {
    await page.setViewportSize(size)
    expect(await practiceOverflow(page), JSON.stringify(size)).toEqual([])
  }
})

for (const size of [
  { width: 1920, height: 1080 },
  { width: 1440, height: 820 },
  { width: 1280, height: 720 },
  // the smallest the desktop window can be, less its title bar
  { width: 1000, height: 670 },
]) {
  test(`the whole path fits one screen: ${size.width} × ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    // in the middle of a lesson, when no reward takes the room of the keys that need care
    await openAsLearner(page, [...before(16), '16-keys'], 'mac', ['ش', 'ق', 'ظ', 'ص'])
    await expect(page.locator('.review')).toBeVisible()
    const problems = await page.evaluate(() => {
      const { scrollHeight, clientHeight, scrollWidth, clientWidth } = document.documentElement
      const cutOff = [...document.querySelectorAll('.next-step, .chapter, .lesson-part, h2')]
        .filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)
        .map((e) => `${e.className} ${e.textContent}`)
      // the letters must not run into their buttons
      const crowded = [...document.querySelectorAll('.lesson-card')].filter((card) => {
        const letters = [...card.querySelectorAll('.lesson-keys span')]
        const left = Math.min(...letters.map((e) => e.getBoundingClientRect().left))
        return left < card.querySelector('.lesson-parts')!.getBoundingClientRect().right
      })
      return {
        scroll: [scrollHeight - clientHeight, scrollWidth - clientWidth],
        cutOff,
        crowded: crowded.map((card) => card.textContent),
      }
    })
    expect(problems).toEqual({ scroll: [0, 0], cutOff: [], crowded: [] })
  })
}

test('the whole card answers the mouse, and starts the part to do next', async ({ page }) => {
  await openAsLearner(page, [...before(3), '3-keys'])
  const card = page.locator('.lesson-card').nth(2)
  const shadow = () => card.evaluate((element) => getComputedStyle(element).boxShadow)
  expect(await shadow()).toBe('none')
  const letters = card.locator('.lesson-keys')
  await letters.hover()
  await expect.poll(shadow).not.toBe('none')
  await letters.click()
  await expect(page.locator('.practice-page h1')).toHaveText(/الدرس ٣: كلمات/)
  await page.keyboard.press('Escape')

  // a button on the card still starts its own part
  await card.locator('.lesson-part').first().click()
  await expect(page.locator('.practice-page h1')).toHaveText(/الدرس ٣: الـمفاتيح/)
  await page.keyboard.press('Escape')

  // a locked card starts nothing
  await page.locator('.lesson-card').nth(9).locator('.lesson-keys').click()
  await expect(page.locator('.path-page')).toBeVisible()
})

test('the cards keep a sensible shape in a very tall window', async ({ page }) => {
  await page.setViewportSize({ width: 1636, height: 1880 })
  await openAsLearner(page)
  for (const tab of [0, 1]) {
    await page.locator('.path-pages button').nth(tab).click()
    const shapes = await page
      .locator('.lesson-card')
      .evaluateAll((cards) => cards.map((card) => card.clientHeight / card.clientWidth))
    expect(Math.max(...shapes)).toBeLessThan(1.2)
  }
})
