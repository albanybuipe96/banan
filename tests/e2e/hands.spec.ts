import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { PICTURE } from '../../src/domain/keyboard/hands'
import { KEY_CENTRES } from '../../src/domain/keyboard/key-rows'
import { BACKSPACE_PLACE, KEY_PLACES } from '../../src/domain/layouts/key-places'
import type { Hand } from '../../src/domain/layouts/types'

/** Where each hand keeps its place: the key with the ridge, and the space bar. */
const RIDGE = { left: 'KeyF', right: 'KeyJ' } as const

interface Seen {
  /** The share of a square, a key wide, that is skin, and that is the gold of the typing finger. */
  skin: number
  gold: number
}

test('in every picture the finger that types is on its key, and the hand keeps its place', async ({
  page,
}) => {
  await page.goto('/')
  const look = (hand: Hand, at: string, squares: { x: number; y: number }[]): Promise<Seen[]> => {
    const file = readFileSync(`src/assets/hands/${hand}-${at}.webp`, 'base64')
    const places = squares.map(({ x, y }) => ({
      x: (x - 0.5 - PICTURE.left[hand]) / PICTURE.width,
      y: (y - 0.5 - PICTURE.top) / PICTURE.height,
    }))
    const size = { width: 1 / PICTURE.width, height: 1 / PICTURE.height }
    return page.evaluate(
      async ([file, places, size]) => {
        const image = new Image()
        image.src = `data:image/webp;base64,${file}`
        await image.decode()
        const canvas = new OffscreenCanvas(image.width, image.height)
        const brush = canvas.getContext('2d')!
        brush.drawImage(image, 0, 0)
        return places.map(({ x, y }) => {
          const [left, top] = [Math.round(x * image.width), Math.round(y * image.height)]
          const [wide, high] = [size.width * image.width, size.height * image.height]
          const { data } = brush.getImageData(left, top, Math.round(wide), Math.round(high))
          let [skin, gold] = [0, 0]
          for (let i = 0; i < data.length; i += 4) {
            const [red, , blue, alpha] = data.slice(i, i + 4)
            // a shadow is dark, and lets the key through
            if (alpha! < 240) continue
            skin++
            if (blue! < red! * 0.62) gold++
          }
          return { skin: (skin * 4) / data.length, gold: (gold * 4) / data.length }
        })
      },
      [file, places, size] as const,
    )
  }
  const centre = (code: string) => KEY_CENTRES.mac.get(code)!
  const wrong: string[] = []
  for (const { hand, code, finger, row } of [...KEY_PLACES, BACKSPACE_PLACE]) {
    if (code === 'Space') continue
    const key = centre(code)
    // a wide key is met at its near side
    const x = code === 'Backspace' ? key.x - 0.45 : key.x
    const thumbs = [0, 1, 2, 3].map((one) => ({
      x: (hand === 'left' ? 4.8 : 6.7) + one * 0.7,
      y: 4.5,
    }))
    const [tip, ridge, ...space] = await look(hand, code, [
      { x, y: key.y },
      centre(RIDGE[hand]),
      ...thumbs,
    ])
    if (tip!.gold < 0.15) wrong.push(`${code}: the finger isn't on it`)
    if (Math.max(...space.map(({ skin }) => skin)) < 0.15)
      wrong.push(`${code}: no thumb on the space bar`)
    // only the index itself leaves the ridge; Backspace is too far for any hand to keep it
    if (finger !== 'index' && row === 'number' && code !== 'Backspace' && ridge!.skin < 0.1) {
      wrong.push(`${code}: the index has left its key`)
    }
  }
  expect(wrong).toEqual([])
})
