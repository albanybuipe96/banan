/** The brushes the scenes share. Everything here is drawn in code: there are no pictures to load. */
import { seededRandom } from '@/domain/drills/random'
import { smoothNoise } from './noise'

export type Brush = CanvasRenderingContext2D
export interface Size {
  width: number
  height: number
}

/** A sheet painted once and then only moved, which is what makes the scenes light to show. */
export interface Sheet extends Size {
  image: HTMLCanvasElement
}

/** @param sharpness pixels painted for each one shown. */
export function paintSheet(
  { width, height }: Size,
  sharpness: number,
  paint: (brush: Brush, size: Size) => void,
): Sheet {
  const image = document.createElement('canvas')
  image.width = Math.ceil(width * sharpness)
  image.height = Math.ceil(height * sharpness)
  const brush = image.getContext('2d')
  if (brush) {
    brush.scale(sharpness, sharpness)
    paint(brush, { width, height })
  }
  return { image, width, height }
}

/**
 * Shows a sheet moved to the left by `shift`, beginning again where it ends. Its edges are put on whole
 * pixels: between two, a thin line would show where one ends and the next begins.
 */
export function showTiled(brush: Brush, sheet: Sheet, shift: number, y = 0, across = sheet.width) {
  const sharpness = brush.getTransform().a
  const onPixel = (x: number) => Math.round(x * sharpness) / sharpness
  const start = -(((shift % sheet.width) + sheet.width) % sheet.width)
  for (let x = start; x < across; x += sheet.width) {
    const left = onPixel(x)
    brush.drawImage(sheet.image, left, y, onPixel(x + sheet.width) - left, sheet.height)
  }
}

export type Stop = readonly [place: number, colour: string]

export function fillDown(brush: Brush, { width, height }: Size, stops: readonly Stop[], top = 0) {
  const fill = brush.createLinearGradient(0, top, 0, height)
  for (const [place, colour] of stops) fill.addColorStop(place, colour)
  brush.fillStyle = fill
  brush.fillRect(0, top, width, height - top)
}

/** A round light, strongest in its middle. */
export function glow(
  brush: Brush,
  x: number,
  y: number,
  radius: number,
  colour: string,
  end: string,
) {
  const fill = brush.createRadialGradient(x, y, 0, x, y, radius)
  fill.addColorStop(0, colour)
  // light falls off quickly, then slowly: a straight fall shows a ring at its edge
  fill.addColorStop(0.35, `color-mix(in srgb, ${colour} 42%, ${end})`)
  fill.addColorStop(0.65, `color-mix(in srgb, ${colour} 12%, ${end})`)
  fill.addColorStop(1, end)
  brush.fillStyle = fill
  brush.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export interface Ridge {
  seed: number
  /** Its middle height and how far it rises and falls, as shares of the sheet's height. */
  base: number
  rise: number
  bumps: number
  octaves?: number
  /** Down the hill: at its crest, and at its foot, where the haze lies. */
  stops: readonly Stop[]
}

export function ridgeLine({ seed, base, rise, bumps, octaves }: Ridge, size: Size) {
  const noise = smoothNoise(seed, bumps, octaves)
  return (x: number) => size.height * (base - (noise(x / size.width) - 0.5) * 2 * rise)
}

/** A line of hills, filled down to the foot of the sheet. */
export function paintRidge(brush: Brush, size: Size, ridge: Ridge): (x: number) => number {
  const line = ridgeLine(ridge, size)
  brush.beginPath()
  brush.moveTo(0, size.height)
  // a little past the edge, or its last sliver stays empty and shows where the sheet begins again
  const end = size.width + 2
  for (let x = 0; x <= end; x += 2) brush.lineTo(x, line(x))
  brush.lineTo(end, size.height)
  brush.closePath()
  const top = size.height * (ridge.base - ridge.rise)
  const fill = brush.createLinearGradient(0, top, 0, size.height)
  for (const [place, colour] of ridge.stops) fill.addColorStop(place, colour)
  brush.fillStyle = fill
  brush.fill()
  return line
}

export function paintStars(brush: Brush, { width, height }: Size, count: number, seed: number) {
  const random = seededRandom(seed)
  for (let i = 0; i < count; i++) {
    const [x, y, size] = [random() * width, random() * height, random()]
    brush.fillStyle = `rgb(255 246 222 / ${0.25 + random() * 0.65})`
    brush.beginPath()
    brush.arc(x, y, 0.5 + size * size * 1.3, 0, Math.PI * 2)
    brush.fill()
  }
}

/** Soft heaps of cloud along a line, lighter above and darker beneath. */
export function paintClouds(
  brush: Brush,
  size: Size,
  look: { seed: number; count: number; y: number; spread: number; light: string; dark: string },
) {
  const random = seededRandom(look.seed)
  for (let i = 0; i < look.count; i++) {
    const x = random() * size.width
    const y = size.height * (look.y + (random() - 0.5) * look.spread)
    const radius = size.height * (0.07 + random() * 0.13)
    // each is painted again past the edge it hangs over, so that the sheet can be tiled
    for (const turn of [-size.width, 0, size.width]) {
      brush.save()
      brush.translate(x + turn, y)
      brush.scale(1.9, 0.75)
      glow(brush, 0, radius * 0.35, radius, look.dark, 'rgb(0 0 0 / 0%)')
      glow(brush, 0, -radius * 0.2, radius * 0.75, look.light, 'rgb(255 255 255 / 0%)')
      brush.restore()
    }
  }
}

/** A date palm, its foot at x, y. */
export function paintPalm(
  brush: Brush,
  x: number,
  y: number,
  tall: number,
  colour: string,
  lean = 0.1,
) {
  const [topX, topY] = [x + tall * lean, y - tall]
  brush.strokeStyle = colour
  brush.lineCap = 'round'
  brush.lineWidth = Math.max(tall * 0.05, 1)
  brush.beginPath()
  brush.moveTo(x, y)
  brush.quadraticCurveTo(x + tall * lean * 0.1, y - tall * 0.6, topX, topY)
  brush.stroke()
  brush.fillStyle = colour
  for (let leaf = 0; leaf < 11; leaf++) {
    const turn = Math.PI * (1.08 - (leaf / 10) * 1.16)
    const long = tall * (0.42 + 0.08 * Math.sin(leaf * 2.4))
    const [endX, endY] = [
      topX + Math.cos(turn) * long,
      topY - Math.sin(turn) * long * 0.55 + long * 0.32,
    ]
    const [midX, midY] = [
      topX + Math.cos(turn) * long * 0.55,
      topY - Math.sin(turn) * long * 0.75 - long * 0.1,
    ]
    brush.beginPath()
    brush.moveTo(topX, topY)
    brush.quadraticCurveTo(midX, midY, endX, endY)
    brush.quadraticCurveTo(midX, midY + long * 0.17, topX, topY + tall * 0.02)
    brush.fill()
  }
}

/** A cypress: a tall dark flame of a tree, bent a little by the wind. */
export function paintCypress(brush: Brush, x: number, y: number, tall: number, colour: string) {
  const wide = tall * 0.13
  brush.fillStyle = colour
  brush.beginPath()
  brush.moveTo(x - tall * 0.07, y - tall)
  brush.bezierCurveTo(
    x + wide * 0.4,
    y - tall * 0.7,
    x + wide * 1.2,
    y - tall * 0.35,
    x + wide * 0.5,
    y,
  )
  brush.lineTo(x - wide * 0.5, y)
  brush.bezierCurveTo(
    x - wide * 1.2,
    y - tall * 0.35,
    x - wide * 0.7,
    y - tall * 0.7,
    x - tall * 0.07,
    y - tall,
  )
  brush.fill()
}

/** The outline of a pointed arch, from its left foot to its right. */
export function pointedArch(brush: Brush, x: number, foot: number, wide: number, tall: number) {
  const spring = foot - tall * 0.55
  const top = foot - tall
  const half = wide / 2
  brush.beginPath()
  brush.moveTo(x - half, foot)
  brush.lineTo(x - half, spring)
  brush.bezierCurveTo(x - half, spring - tall * 0.24, x - half * 0.42, top + tall * 0.09, x, top)
  brush.bezierCurveTo(
    x + half * 0.42,
    top + tall * 0.09,
    x + half,
    spring - tall * 0.24,
    x + half,
    spring,
  )
  brush.lineTo(x + half, foot)
}
