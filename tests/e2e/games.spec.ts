import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, typeToTheEnd } from './support'

/** Every part before a lesson of letters. */
const before = (lesson: number) =>
  Array.from({ length: lesson - 1 }, (_, i) => [`${i + 1}-keys`, `${i + 1}-words`]).flat()

const NAMES = ['الـمطر', 'السلسلة', 'الـحفظ', 'السباق', 'الرحلة']
async function play(page: Page, name: string) {
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await page.locator('.game-choice', { hasText: name }).first().click()
  await expect(page.locator('.game-bar h1')).toHaveText(name)
}

/** Types by what is written on the keys. */
async function type(page: Page, text: string) {
  for (const letter of text) {
    const code =
      letter === ' '
        ? 'Space'
        : await page.evaluate((one) => {
            for (const key of document.querySelectorAll('.key[data-code]')) {
              const written = (part: string) =>
                key.querySelector(`.key-${part}`)?.textContent.trim()
              const code = key.getAttribute('data-code')!
              if (written('main') === one) return code
              if (written('shift') === one) return `Shift+${code}`
            }
            return ''
          }, letter)
    await page.keyboard.press(code)
  }
}

test('the games open with the third lesson, and are left with Esc', async ({ page }) => {
  await openAsLearner(page)
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await expect(page.locator('.game-choice').first()).toBeDisabled()
  await openAsLearner(page, before(4))
  await play(page, NAMES[0]!)
  // the icon that opened the panel has let go of the keys
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY')
  await page.keyboard.press('Escape')
  await expect(page.locator('.path-page')).toBeVisible()
})

test('a finished lesson brings a game of its keys, and the game leads to the next lesson', async ({
  page,
}) => {
  await openAsLearner(page, ['1-keys', '2-keys'])
  await openPart(page, 2, 1)
  await typeToTheEnd(page)
  await page.keyboard.press('Enter')
  await typeToTheEnd(page)
  await expect(page.locator('.result-page h1')).toHaveText('أتقنتَ الدرس!')
  await page.keyboard.press('Enter')
  await expect(page.locator('.game-bar h1')).toHaveText('السلسلة')
  expect(await page.locator('.game-word').innerText()).toMatch(/^[بتال]+$/)
  // left before its end, it waits on the path, even after the app was closed
  await page.keyboard.press('Escape')
  await expect(page.locator('.path-reward')).toContainText('السلسلة')
  await page.reload()
  await page.locator('.path-reward button').click()
  for (let i = 0; i < 3; i++) await page.keyboard.press('KeyQ')
  await expect(page.locator('.game-over')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('.practice-page h1')).toContainText('الدرس ٣')
  await page.keyboard.press('Escape')
  await expect(page.locator('.path-reward')).toHaveCount(0)
})

test('the path has room for a reward in a small window', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 670 })
  await openAsLearner(page, before(6), 'mac', ['ل', 'ن'])
  for (const language of ['ar', 'en']) {
    await page.evaluate((language) => {
      const saved = JSON.parse(localStorage.getItem('banan-v1')!)
      saved.learners[0].choices.language = language
      localStorage.setItem('banan-v1', JSON.stringify(saved))
    }, language)
    await page.reload()
    await expect(page.locator('.path-reward')).toBeVisible()
    const isCut = await page
      .locator('.next-step')
      .evaluate((column) => column.scrollHeight > column.clientHeight)
    expect(isCut, language).toBe(false)
  }
})

test('rain: a word is typed as it falls', async ({ page }) => {
  await openAsLearner(page, before(16))
  await play(page, NAMES[0]!)
  const drop = page.locator('.drop').first()
  const word = await drop.innerText()
  const high = (await drop.boundingBox())!.y
  await expect.poll(async () => (await drop.boundingBox())!.y).toBeGreaterThan(high + 4)
  await type(page, word.slice(0, 1))
  await expect(page.locator('.drop.target')).toHaveText(word)
  await type(page, word.slice(1))
  await expect(page.locator('.game-bar-score')).toHaveText('كلمة واحدة')
})

test('the chain: a slip breaks it, three end the game, and the best is kept', async ({ page }) => {
  await openAsLearner(page, before(16))
  await play(page, NAMES[1]!)
  for (let i = 0; i < 3; i++) await type(page, await page.locator('.game-word').innerText())
  await expect(page.locator('.game-bar-score')).toHaveText('٣ حلقات')
  await page.keyboard.press('Space')
  await expect(page.locator('.lives .lost')).toHaveCount(1)
  await expect(page.locator('.key.wrong')).toHaveCount(1)
  await page.keyboard.press('Space')
  await page.keyboard.press('Space')
  await expect(page.locator('.game-over h2')).toHaveText('هٰذه أفضل نتائجك!')
  await expect(page.locator('.game-score')).toHaveText('٣ حلقات')
  await page.keyboard.press('Enter')
  await expect(page.locator('.game-word')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await expect(page.getByRole('dialog')).toContainText('أفضل نتيجة: ٣ حلقات')
})

test('from memory: the line hides, and is typed without it', async ({ page }) => {
  await openAsLearner(page, before(16))
  await play(page, NAMES[2]!)
  const line = await page.locator('.game-line').innerText()
  expect(line.split(' ')).toHaveLength(2)
  await type(page, line.slice(0, 2))
  await expect(page.locator('.game-line')).toHaveText(line.slice(0, 2))
  await type(page, line.slice(2))
  await expect(page.locator('.game-bar-score')).toHaveText('كلمتان')
})

test('the race: it waits for the first key, and stands still while paused', async ({ page }) => {
  await openAsLearner(page, before(16))
  await play(page, NAMES[3]!)
  const other = page.locator('.track:not(.own) b')
  const place = async () => (await other.boundingBox())!.x
  const start = await place()
  await page.waitForTimeout(400)
  expect(await place()).toBe(start)
  await type(page, (await page.locator('.game-line').innerText())[0]!)
  await expect.poll(place).toBeLessThan(start - 5)
  await page.getByRole('button', { name: 'إيقاف مؤقت' }).click()
  const paused = await place()
  await page.waitForTimeout(400)
  expect(await place()).toBe(paused)
  await page.keyboard.press('Enter')
  await expect.poll(place).toBeLessThan(paused - 5)
})

test('the journey: along a maqāmah to its city, and on another day from there', async ({
  page,
}) => {
  await openAsLearner(page, before(26))
  await play(page, NAMES[4]!)
  await expect(page.locator('.journey-said h2')).toHaveText('البصرة')
  // Abū Zayd is met in the cities ahead, and not on the road
  await expect(page.locator('.journey-abu-zayd')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page.locator('.journey-goal')).toHaveText('صنعاء')
  await expect(page.locator('.journey-vowels')).toContainText('غارِبَ الاغتِرابِ')
  await expect(page.locator('.journey-meaning')).toHaveText('الغارِب: مقدَّم سنام البعير')
  await expect(page.locator('.journey-abu-zayd')).toHaveCount(0)
  for (let i = 0; i < 6; i++) await type(page, await page.locator('.game-line').innerText())
  await expect(page.locator('.journey-said h2')).toHaveText('صنعاء')
  await expect(page.locator('.journey-abu-zayd')).toContainText('أُهْبَةُ السّياحَةِ')
  await expect(page.locator('.journey-map .reached')).toHaveCount(2)
  await expect(page.locator('.journey-words p')).toHaveCount(6)
  await page.reload()
  await page.getByRole('button', { name: 'الألعاب' }).click()
  await expect(page.getByRole('dialog')).toContainText('أبعد مدينة: صنعاء')
  await page.locator('.game-choice', { hasText: NAMES[4]! }).click()
  await page.getByRole('button', { name: 'إلـىٰ حلوان' }).click()
  await expect(page.locator('.game-line')).toBeVisible()
})

test('the journey is along the maqāmāt for a beginner too, who is shown the new keys', async ({
  page,
}) => {
  await openAsLearner(page, ['1-keys'])
  await play(page, NAMES[4]!)
  await page.keyboard.press('Enter')
  await expect(page.locator('.journey-vowels')).toContainText('غارِبَ الاغتِرابِ')
  // ا isn't learned yet, so its key is lit; ت is, so it isn't
  await expect(page.locator('.key.next')).toHaveAttribute('data-code', 'KeyH')
  await type(page, 'اق')
  await expect(page.locator('.game-line .run-typed')).toHaveText('اق')
  await expect(page.locator('.key.next')).toHaveCount(0)
})

test('every game fits its window', async ({ page }) => {
  await openAsLearner(page, before(16))
  for (const size of [
    { width: 1440, height: 820 },
    { width: 1000, height: 670 },
  ]) {
    await page.setViewportSize(size)
    for (const name of NAMES) {
      await play(page, name)
      const problems = await page.evaluate(() => {
        const field = document.querySelector('.game-field')!
        const inside = field.firstElementChild!
        const bottom = document.querySelector('.keyboard')!.getBoundingClientRect().bottom
        return {
          field: field.clientHeight < 180,
          cutOff: inside.scrollHeight > field.clientHeight + 1,
          keyboard: bottom > innerHeight,
          scrolls: document.documentElement.scrollHeight > innerHeight,
        }
      })
      expect(problems, `${name} ${size.width}`).toEqual({
        ...{ field: false, cutOff: false, keyboard: false, scrolls: false },
      })
      await page.keyboard.press('Escape')
    }
  }
})

test('the journey fits a small window in every city and on every road, in English too', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1000, height: 670 })
  await openAsLearner(page, before(26))
  /** Parts that run out of the field, or over one another. */
  const problems = () =>
    page.evaluate(() => {
      const field = document.querySelector('.game-field')!.getBoundingClientRect()
      const parts = [...document.querySelectorAll('.journey-card > *, .journey-road > *')]
      const boxes = parts.map((part) => part.getBoundingClientRect())
      const outside = boxes.filter(({ top, bottom }) => top < field.top || bottom > field.bottom)
      const isCard = document.querySelector('.journey-card') !== null
      const over = boxes.filter((box, i) => isCard && i > 0 && box.left < boxes[i - 1]!.right)
      const line = document.querySelector('.game-line')
      const isBroken = line
        ? line.clientHeight > parseFloat(getComputedStyle(line).fontSize) * 2.6
        : false
      const name = document.querySelector('.journey-abu-zayd')?.getBoundingClientRect()
      const keyboard = document.querySelector('.keyboard')!.getBoundingClientRect()
      const card = document.querySelector('.journey-card')?.getBoundingClientRect()
      const isNameOver =
        !!name &&
        (name.left < 0 ||
          name.right > keyboard.left ||
          (name.right > card!.left && name.top < card!.bottom))
      return { outside: outside.length, over: over.length, isBroken, isNameOver }
    })
  const none = { outside: 0, over: 0, isBroken: false, isNameOver: false }
  for (const language of ['ar', 'en']) {
    for (const score of [0, 1, 2, 3, 4]) {
      await page.evaluate(
        ([language, score]) => {
          const saved = JSON.parse(localStorage.getItem('banan-v1')!)
          saved.learners[0].choices.language = language
          saved.scores = [
            { learnerId: 'a', game: 'journey', score, at: '2026-12-25T10:00:00.000Z' },
          ]
          localStorage.setItem('banan-v1', JSON.stringify(saved))
        },
        [language, score] as const,
      )
      await page.reload()
      await page.locator('.header-icon').nth(2).click()
      await page.locator('.game-choice').nth(4).click()
      expect(await problems(), `${language} ${score}`).toEqual(none)
      await page.keyboard.press('Enter')
      expect(await problems(), `${language} ${score} road`).toEqual(none)
    }
  }
  for (let i = 0; i < 6; i++) {
    expect(await problems()).toEqual(none)
    await type(page, await page.locator('.game-line').innerText())
  }
  await expect(page.locator('.journey-said h2')).toHaveText('Road’s end')
  expect(await problems()).toEqual(none)
  await page.keyboard.press('Enter')
  await expect(page.locator('.journey-said h2')).toHaveText('al-Baṣrah')
})

/** What the scene looks like, made small enough to compare. */
const picture = (page: Page) =>
  page.locator('.game-scene').evaluate((scene: HTMLCanvasElement) => {
    const small = document.createElement('canvas')
    small.width = 90
    small.height = 60
    const brush = small.getContext('2d')!
    brush.drawImage(scene, 0, 0, 90, 60)
    return [...brush.getImageData(0, 0, 90, 60).data].filter((_, index) => index % 4 !== 3)
  })
const difference = (a: number[], b: number[]) =>
  a.reduce((sum, value, index) => sum + Math.abs(value - b[index]!), 0) / a.length

test('each game has its own scene, which moves with it and stops with it', async ({ page }) => {
  await openAsLearner(page, before(16))
  const scenes: number[][] = []
  for (const name of NAMES) {
    await play(page, name)
    scenes.push(await picture(page))
    await page.keyboard.press('Escape')
  }
  for (const [index, scene] of scenes.entries()) {
    for (const other of scenes.slice(index + 1)) expect(difference(scene, other)).toBeGreaterThan(8)
  }
  await play(page, NAMES[1]!)
  for (let i = 0; i < 6; i++) await type(page, await page.locator('.game-word').innerText())
  // the chain hangs over the gorge now
  await expect.poll(async () => difference(scenes[1]!, await picture(page))).toBeGreaterThan(0.4)
  await page.getByRole('button', { name: 'إيقاف مؤقت' }).click()
  const paused = await picture(page)
  await page.waitForTimeout(500)
  expect(difference(paused, await picture(page))).toBe(0)
})

test('with little motion a scene is a picture, which changes only with the game', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openAsLearner(page, before(16))
  await play(page, NAMES[1]!)
  const first = await picture(page)
  await page.waitForTimeout(500)
  expect(difference(first, await picture(page))).toBe(0)
  for (let i = 0; i < 6; i++) await type(page, await page.locator('.game-word').innerText())
  await expect.poll(async () => difference(first, await picture(page))).toBeGreaterThan(0.2)
})
