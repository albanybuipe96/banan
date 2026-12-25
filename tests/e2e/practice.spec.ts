import { expect, test } from '@playwright/test'
import { openAsLearner, openPart, practiceOverflow, pressNext, typeToTheEnd } from './support'

test.beforeEach(async ({ page }) => {
  await openAsLearner(page)
})

test('two good tries master the first lesson and lead to the next', async ({ page }) => {
  await openPart(page, 1, 0)
  await expect(page.locator('.practice-line')).toHaveText('بببب تتتت ببتت تتبب بتبت تبتب')
  await typeToTheEnd(page)
  await expect(page.locator('.result-page h1')).toHaveText('أحسنتَ! مرّة أخرى وتُتقنه')
  // a learner still typing presses Space: nothing may start by itself
  await page.keyboard.press('Space')
  await expect(page.locator('.result-page')).toBeVisible()

  await page.keyboard.press('Enter')
  await typeToTheEnd(page)
  await expect(page.locator('.result-page h1')).toHaveText('أتقنتَ الدرس!')
  await page.getByRole('button', { name: 'الدرس التالي' }).click()
  await expect(page.locator('.practice-page h1')).toContainText('الدرس ٢')

  await page.keyboard.press('Escape')
  await expect(page.locator('.lesson-part.mastered')).toHaveCount(1)
  await expect(page.locator('.lesson-card').nth(1).locator('.lesson-part.current')).toHaveCount(1)
})

test('a wrong key waits, is shown, and lowers the accuracy', async ({ page }) => {
  await openPart(page, 1, 0)
  await pressNext(page)
  await page.keyboard.press('KeyQ')
  await expect(page.locator('.key.wrong')).toHaveAttribute('data-code', 'KeyQ')
  await expect(page.locator('.practice-stats dd').first()).toHaveText('٥٠٪')
  await pressNext(page)
  await expect(page.locator('.key.wrong')).toHaveCount(0)
  await expect(page.locator('.run-slip')).toHaveText('ب')
})

test('the finger to use is named', async ({ page }) => {
  await openPart(page, 1, 0)
  await expect(page.locator('.finger-tip')).toContainText('بالسبّابة من اليد اليسرى')
  for (let i = 0; i < 4; i++) await pressNext(page)
  await expect(page.locator('.finger-tip')).toHaveText('الـمسافة بالإبهام')
})

test('the Windows layout has its own keys, and types لا with one', async ({ page }) => {
  await openAsLearner(page, ['1-keys', '2-keys'], 'windows')
  await openPart(page, 2, 1)
  await expect(page.locator('[data-code="KeyV"] .key-main')).toHaveText('ر')
  // go to the first لا of the drill, then type it with its own key
  const line = page.locator('.practice-line')
  while (
    !(await line.locator('.run-next, .run-next + .run-waiting').allTextContents())
      .join('')
      .startsWith('لا')
  )
    await pressNext(page)
  const typedBefore = (await line.locator('.run-typed').allTextContents()).join('').length
  await page.keyboard.press('KeyB')
  await expect(page.locator('.key.wrong')).toHaveCount(0)
  await expect
    .poll(async () => (await line.locator('.run-typed').allTextContents()).join('').length)
    .not.toBe(typedBefore + 1)
})

test('colouring letters does not break their joins', async ({ page }) => {
  await openAsLearner(page, ['1-keys', '2-keys'])
  await openPart(page, 2, 1)
  for (let i = 0; i < 4; i++) await pressNext(page)
  const [coloured, plain] = await page.locator('.practice-line').evaluate((line) => {
    const copy = line.cloneNode() as HTMLElement
    copy.textContent = line.textContent
    copy.style.width = line.style.width = 'max-content'
    line.after(copy)
    return [line.getBoundingClientRect().width, copy.getBoundingClientRect().width]
  })
  expect(Math.abs(coloured! - plain!)).toBeLessThan(1)
})

test('the hand reaches for the key, and the key goes down with the real one', async ({ page }) => {
  await openPart(page, 1, 0)
  await expect(page.locator('.active-finger')).toHaveAttribute('data-finger', 'left index')
  // both pictures are really there, and the letters are seen through them
  const widths = await page
    .locator('.hand')
    .evaluateAll((hands) => hands.map((hand) => (hand as HTMLImageElement).naturalWidth))
  expect(widths).toEqual([936, 936])
  const opacity = await page.locator('.hands').evaluate((hands) => getComputedStyle(hands).opacity)
  expect(Number(opacity)).toBeLessThan(0.35)
  await page.keyboard.down('KeyF')
  await expect(page.locator('[data-code="KeyF"]')).toHaveClass(/pressed/)
  await page.keyboard.up('KeyF')
  await expect(page.locator('.key.pressed')).toHaveCount(0)
  for (let i = 0; i < 4; i++) await pressNext(page)
  await expect(page.locator('.active-finger')).toHaveAttribute('data-finger', 'right index')
})

test('what is written on the keys stays on them, on both keyboards', async ({ page }) => {
  for (const layout of ['mac', 'mac-apple', 'windows'] as const) {
    await openAsLearner(page, [], layout)
    await openPart(page, 1, 0)
    for (const size of [
      { width: 1440, height: 900 },
      { width: 1000, height: 670 },
    ]) {
      await page.setViewportSize(size)
      const outside = await page.evaluate(() =>
        [...document.querySelectorAll('.key')].flatMap((key) => {
          const box = key.getBoundingClientRect()
          return [...key.querySelectorAll('.key-main, .key-latin, .key-name')]
            .filter((label) => {
              const range = document.createRange()
              range.selectNodeContents(label)
              const text = range.getBoundingClientRect()
              return text.width > 0 && (text.left < box.left || text.right > box.right)
            })
            .map((label) => `${key.getAttribute('data-code')}: ${label.textContent}`)
        }),
      )
      expect(outside, `${layout} ${size.width}`).toEqual([])
    }
  }
})

test('the keyboard lies at the bottom of the window, however tall it is', async ({ page }) => {
  await openPart(page, 1, 0)
  for (const height of [700, 1000, 1700]) {
    await page.setViewportSize({ width: 1440, height })
    const below = await page.locator('.keyboard').evaluate((keyboard) => {
      const { bottom, width } = keyboard.getBoundingClientRect()
      // in keys, of which there are fifteen in a row
      return (innerHeight - bottom) / (width / 15)
    })
    expect(below, `${height}`).toBeGreaterThan(0.2)
    expect(below, `${height}`).toBeLessThan(1)
    expect(await practiceOverflow(page), `${height}`).toEqual([])
  }
})

test('the text is on a lens of glass that keeps to its size', async ({ page }) => {
  await openPart(page, 1, 0)
  const fits = () =>
    page.evaluate(() => {
      const pane = document.querySelector<HTMLElement>('.glass-pane')!
      const filter = pane.querySelector('filter')
      // it is made once the pane has been measured
      if (!filter) return false
      const glass = getComputedStyle(pane.querySelector('.glass-body')!).backdropFilter
      return (
        glass.includes(filter.id) &&
        Number(filter.getAttribute('width')) === pane.offsetWidth &&
        Number(filter.getAttribute('height')) === pane.offsetHeight
      )
    })
  await expect.poll(fits).toBe(true)
  await page.setViewportSize({ width: 1050, height: 700 })
  await expect.poll(fits).toBe(true)
})

test.describe('in a browser that cannot bend what is behind', () => {
  test.use({ userAgent: 'Mozilla/5.0 (Macintosh) AppleWebKit/605 Version/18.0 Safari/605' })
  test('the glass is frosted', async ({ page }) => {
    await openPart(page, 1, 0)
    await expect(page.locator('.glass-pane')).toBeVisible()
    await expect(page.locator('.glass-lens')).toHaveCount(0)
    const glass = await page
      .locator('.glass-body')
      .evaluate((body) => getComputedStyle(body).backdropFilter)
    expect(glass).toContain('blur')
  })
})

test('the clock starts with the first key, and is paused, gone on with and begun again', async ({
  page,
}) => {
  await openPart(page, 1, 0)
  const clock = page.getByRole('timer')
  const pause = page.getByRole('button', { name: 'إيقاف مؤقت' })
  await expect(pause).toBeDisabled()
  await page.waitForTimeout(1100)
  await expect(clock).toHaveText('٠٠:٠٠')
  await pressNext(page)
  await expect(clock).toHaveText('٠٠:٠١')
  await pause.click()
  await expect(page.locator('.finger-tip')).toContainText('توقّف مؤقت')
  const stoppedAt = (await clock.textContent())!
  // no key types
  await pressNext(page)
  await page.keyboard.press('Space')
  await page.waitForTimeout(1200)
  await expect(clock).toHaveText(stoppedAt)
  await expect(page.locator('.run-typed')).toHaveText('ب')
  await page.keyboard.press('Enter')
  await expect(clock).not.toHaveText(stoppedAt)
  // a button that was clicked isn't pressed again by the keys that follow
  await pause.click()
  await page.getByRole('button', { name: 'متابعة', exact: true }).click()
  await page.keyboard.press('Enter')
  await expect(pause).toBeVisible()
  await pressNext(page)
  await page.getByRole('button', { name: 'البدء من جديد' }).click()
  await expect(clock).toHaveText('٠٠:٠٠')
  await expect(page.locator('.run-typed')).toHaveCount(0)
  await expect(pause).toBeDisabled()
})

test('the clock waits behind an open panel', async ({ page }) => {
  await openPart(page, 1, 0)
  await pressNext(page)
  await page.getByRole('button', { name: 'الإعدادات' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'متابعة', exact: true })).toBeEnabled()
})
