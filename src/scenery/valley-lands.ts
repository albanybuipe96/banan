/** The lands of the valley, painted once for each light: the sky, the mountains, the shore, the hills. */
import { seededRandom } from '@/domain/drills/random'
import {
  fillDown,
  glow,
  paintCypress,
  paintPalm,
  paintRidge,
  paintStars,
  type Brush,
  type Size,
} from './paint'
import { paintTown } from './town'
import type { HourLook } from './valley-hours'

export const SHORE = 0.66
/** How fast each line of land goes by, from the furthest. */
export const SPEEDS = { far: 0.06, middle: 0.14, shore: 0.24, hill: 0.5, near: 1 }
export type Land = keyof typeof SPEEDS
export const LANDS = Object.keys(SPEEDS) as Land[]

export function paintSky(brush: Brush, size: Size, look: HourLook) {
  fillDown(brush, size, look.sky)
  paintStars(brush, { width: size.width, height: size.height * 0.55 }, look.stars, 90)
  const { x, y, size: share, colour, light } = look.disc
  const [left, top, radius] = [size.width * x, size.height * y, size.height * share]
  glow(brush, left, top, radius * 12, light, 'rgb(255 255 255 / 0%)')
  brush.fillStyle = colour
  brush.beginPath()
  brush.arc(left, top, radius, 0, Math.PI * 2)
  brush.fill()
}

/** Mist lying over what is already painted, thickest at its foot. */
function layMist(brush: Brush, size: Size, colour: string, top: number, foot: number) {
  brush.save()
  brush.globalCompositeOperation = 'source-atop'
  const fill = brush.createLinearGradient(0, size.height * top, 0, size.height * foot)
  fill.addColorStop(0, `color-mix(in srgb, ${colour} 0%, transparent)`)
  fill.addColorStop(1, colour)
  brush.fillStyle = fill
  brush.fillRect(0, size.height * top, size.width, size.height * (1 - top))
  brush.restore()
}

/** Trees in groves along a line of hills: cypresses, and palms among them. */
function plant(
  brush: Brush,
  size: Size,
  line: (x: number) => number,
  { seed, count, tall, colour }: { seed: number; count: number; tall: number; colour: string },
) {
  const random = seededRandom(seed)
  for (let tree = 0; tree < count; tree++) {
    const grove = Math.floor(random() * 7)
    const x = size.width * ((grove + 0.5) / 7 + (random() - 0.5) * 0.12)
    const high = size.height * tall * (0.6 + random() * 0.6)
    if (random() < 0.3) paintPalm(brush, x, line(x) + 4, high * 0.8, colour, (random() - 0.5) * 0.3)
    else paintCypress(brush, x, line(x) + 5, high, colour)
  }
}

export const PAINTERS: Record<Land, (brush: Brush, size: Size, look: HourLook) => void> = {
  far(brush, size, { far, mist }) {
    const stops = [
      [0, far[0]],
      [0.7, far[1]],
    ] as const
    paintRidge(brush, size, { seed: 58, base: 0.46, rise: 0.19, bumps: 6, octaves: 6, stops })
    layMist(brush, size, mist, 0.4, SHORE)
  },
  middle(brush, size, { middle, mist }) {
    const stops = [
      [0, middle[0]],
      [0.7, middle[1]],
    ] as const
    paintRidge(brush, size, { seed: 14, base: 0.57, rise: 0.12, bumps: 7, octaves: 6, stops })
    layMist(brush, size, mist, 0.52, SHORE)
  },
  // only what stands on the shore: the lake itself is shown moving
  shore(brush, size, { town, windows, middle }) {
    brush.fillStyle = middle[0]
    brush.beginPath()
    brush.ellipse(
      size.width * 0.3,
      size.height * (SHORE + 0.006),
      size.width * 0.17,
      size.height * 0.014,
      0,
      0,
      Math.PI * 2,
    )
    brush.fill()
    paintTown(brush, size.width * 0.3, size.height * SHORE, size.height * 0.115, {
      colour: town,
      windows,
    })
  },
  hill(brush, size, { hill, trees, mist }) {
    const stops = [
      [0, hill[0]],
      [0.8, hill[1]],
    ] as const
    const line = paintRidge(brush, size, {
      seed: 29,
      base: 0.79,
      rise: 0.09,
      bumps: 4,
      octaves: 4,
      stops,
    })
    plant(brush, size, line, {
      seed: 3,
      count: 80,
      tall: 0.05,
      colour: `color-mix(in srgb, ${trees} 70%, ${hill[0]})`,
    })
    layMist(brush, size, `color-mix(in srgb, ${mist} 40%, transparent)`, 0.8, 1)
  },
  near(brush, size, { near, trees }) {
    const stops = [
      [0, near[0]],
      [0.9, near[1]],
    ] as const
    const line = paintRidge(brush, size, {
      seed: 83,
      base: 0.94,
      rise: 0.1,
      bumps: 4,
      octaves: 4,
      stops,
    })
    plant(brush, size, line, { seed: 8, count: 34, tall: 0.15, colour: trees })
  },
}
