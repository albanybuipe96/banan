/**
 * How a pane of real glass bends what is behind it. The pane is flat, with a rounded bevel all
 * round: through the flat part one sees straight, and through the bevel the light turns inwards,
 * the more the nearer to the edge.
 *
 * The result is a picture for SVG's `feDisplacementMap`: red says how far to look sideways and green
 * how far up or down, with the middle value for straight on.
 */
export interface Pane {
  width: number
  height: number
  /** Of its corners. */
  radius: number
  /** How far in from the edge the bevel reaches. */
  bevel: number
}

/** How much glass slows light, against air. */
const REFRACTION = 1.5
/** The glass's thickness, in bevel widths. */
const THICKNESS = 1.1

/** The surface's height over the bevel, 0 at the edge to 1 where it is flat: a soft shoulder. */
const surface = (t: number) => (1 - (1 - t) ** 4) ** 0.25

/** How far light is turned aside at `t` of the way over the bevel, in bevel widths (Snell's law). */
export function bendAt(t: number): number {
  if (t >= 1) return 0
  const near = Math.max(t, 0.02)
  const step = 0.001
  const slope = (surface(near + step) - surface(near - step)) / (2 * step)
  const incoming = Math.atan(slope)
  const inGlass = Math.asin(Math.sin(incoming) / REFRACTION)
  return Math.tan(incoming - inGlass) * (surface(near) * 0.5 + THICKNESS)
}

/** The furthest any of it is bent, in bevel widths: what the map's full red or green stands for. */
export const MOST_BENT = Math.max(...Array.from({ length: 101 }, (_, i) => bendAt(i / 100)))

/** From a point to the pane's edge: how deep inside it is, and which way is inwards. */
function toEdge(x: number, y: number, { width, height, radius }: Pane) {
  const fromMiddleX = x - width / 2
  const fromMiddleY = y - height / 2
  const cornerX = Math.abs(fromMiddleX) - (width / 2 - radius)
  const cornerY = Math.abs(fromMiddleY) - (height / 2 - radius)
  const isCorner = cornerX > 0 && cornerY > 0
  const out = isCorner ? Math.hypot(cornerX, cornerY) : Math.max(cornerX, cornerY)
  const across = isCorner ? cornerX / out : Number(cornerX > cornerY)
  const down = isCorner ? cornerY / out : Number(cornerX <= cornerY)
  return {
    depth: radius - out,
    inX: -Math.sign(fromMiddleX) * across,
    inY: -Math.sign(fromMiddleY) * down,
  }
}

const STRAIGHT = 128

/** The map's pixels (red, green, blue, opaque), one for each unit of the pane. */
export function lensMap(pane: Pane): Uint8ClampedArray<ArrayBuffer> {
  const { width, height, bevel } = pane
  const pixels = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const { depth, inX, inY } = toEdge(x + 0.5, y + 0.5, pane)
      const bend = (bendAt(Math.max(depth, 0) / bevel) / MOST_BENT) * 127
      const at = (y * width + x) * 4
      pixels.set([STRAIGHT + inX * bend, STRAIGHT + inY * bend, STRAIGHT, 255], at)
    }
  }
  return pixels
}
