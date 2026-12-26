import type { Page } from '@playwright/test'
import { DEFAULT_GAMES } from '../../shared/game-tuning'
import type { LayoutId, LearningData } from '../../shared/learning'
import { localDay } from '../../src/domain/dates'

const STORAGE_KEY = 'banan-v1'

/** Opens the app as a learner who has mastered these parts (given as '1-keys', '2-words' …). */
export async function openAsLearner(
  page: Page,
  mastered: string[] = [],
  layout: LayoutId = 'mac',
  weakKeys: string[] = [],
) {
  const at = '2026-12-24T10:00:00.000Z'
  const attempt = (part: string) => ({ learnerId: 'a', part, accuracy: 1, speed: 30, at })
  const saved: LearningData = {
    learners: [
      {
        id: 'a',
        name: 'سعاد',
        layout,
        keyboard: { hands: true, faintness: 0, latin: true },
        fonts: { texts: 'amiri', interface: 'own' },
        sounds: { keys: 'soft', keysVolume: 70, music: true, musicVolume: 50 },
        background: 'stars',
        choices: {
          theme: 'green',
          textSize: 'usual',
          marks: 'usual',
          language: 'ar',
          clearness: 50,
          birds: 'none',
          fish: 'none',
        },
        games: DEFAULT_GAMES,
        startsAt: 1,
        createdAt: at,
      },
    ],
    attempts: mastered.flatMap((part) => [attempt(part), attempt(part)]),
    keyDays: weakKeys.map((character) => ({
      learnerId: 'a',
      character,
      day: localDay(new Date()),
      presses: 20,
      slips: 5,
      time: 0,
    })),
    texts: [],
    scores: [],
    lastLearnerId: 'a',
  }
  await page.goto('/')
  await page.evaluate(
    ([key, text]) => localStorage.setItem(key!, text!),
    [STORAGE_KEY, JSON.stringify(saved)],
  )
  await page.reload()
}

/** What the screen asks for next ('Shift+KeyD'), or null when the practice is over. */
const nextPress = (page: Page): Promise<string | null> =>
  // one question a key, not several: a slow computer types whole lessons in these tests
  page.evaluate(() => {
    const code = document.querySelector('.key.next')?.getAttribute('data-code')
    if (!code) return null
    return document.querySelector('.key.held') ? `Shift+${code}` : code
  })

/** Presses the key the screen asks for. */
export async function pressNext(page: Page): Promise<void> {
  await page.locator('.key.next').waitFor()
  await page.keyboard.press((await nextPress(page))!)
}

/** Types the practice to its end as the screen asks. */
export async function typeToTheEnd(page: Page): Promise<void> {
  await page.locator('.key.next').waitFor()
  for (let press = await nextPress(page); press; press = await nextPress(page)) {
    await page.keyboard.press(press)
  }
}

const FIRST_TEXT_LESSON = 26

/** Opens a part of a lesson: its keys (0) or its words (1); a lesson of whole texts has one part. */
export async function openPart(page: Page, lesson: number, part: number): Promise<void> {
  const isText = lesson >= FIRST_TEXT_LESSON
  await page
    .locator('.path-pages button')
    .nth(isText ? 1 : 0)
    .click()
  await page
    .locator('.lesson-card')
    .nth(lesson - (isText ? FIRST_TEXT_LESSON : 1))
    .locator('.lesson-part')
    .nth(part)
    .click()
}

/**
 * What doesn't fit on the practice page. It never scrolls, so what is too much would be cut off:
 * everything must be inside the window, one thing under another.
 */
export const practiceOverflow = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const { scrollHeight, clientHeight, scrollWidth, clientWidth } = document.documentElement
    const problems = scrollHeight > clientHeight || scrollWidth > clientWidth ? ['scrolls'] : []
    const parts = [
      '.app-header',
      '.stage-ribbon, .stage-none',
      '.glass-pane',
      '.practice-stats',
      '.finger-tip',
      '.keyboard',
    ]
    let above = 0
    for (const part of parts) {
      const { top, bottom } = document.querySelector(part)!.getBoundingClientRect()
      if (top < above - 1) problems.push(`${part} runs into what is above it`)
      above = bottom
    }
    if (above > clientHeight) problems.push('.keyboard is cut off')
    return problems
  })
