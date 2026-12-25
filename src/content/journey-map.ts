/**
 * The map of the journey, drawn from places given in degrees east and north. The coasts are only as
 * exact as a small map needs, and there are no borders: there were none like today's.
 */
type Place = readonly [east: number, north: number]

const WEST = -12
const NORTH = 45
/** Pixels for a degree: fewer from east to west, as so far north the degrees are narrower. */
const ACROSS = 8.6
const DOWN = 10
export const MAP_SIZE = { width: 585, height: 300 }

export const onMap = (east: number, north: number): { x: number; y: number } => ({
  x: (east - WEST) * ACROSS,
  y: (NORTH - north) * DOWN,
})

const SEAS: readonly (readonly Place[])[] = [
  // the ocean in the west
  // prettier-ignore
  [[-14, 48], [-1.5, 46], [-1.2, 44], [-2, 43.4], [-8, 43.7], [-9.2, 43], [-8.8, 41], [-9.4, 38.7],
    [-8.9, 37], [-6.4, 36.8], [-5.6, 36], [-5.9, 35.7], [-6.8, 34], [-9.2, 32.5], [-9.8, 31],
    [-9.6, 30], [-11, 28.5], [-14, 27]],
  // the Mediterranean, along its north and back along its south
  // prettier-ignore
  [[-5.7, 36], [-4.4, 36.7], [-2.2, 36.8], [-0.7, 37.6], [0, 38.7], [-0.3, 39.5], [0.8, 40.8],
    [3.2, 41.9], [3.1, 43.1], [5, 43.3], [7.5, 43.7], [8.9, 44.4], [10.2, 43.9], [10.6, 42.9],
    [12.2, 41.7], [14, 40.8], [15.6, 40], [16.1, 38.8], [15.7, 38], [16.6, 38.4], [17.1, 39],
    [16.6, 39.8], [17, 40.5], [18.4, 39.9], [18.4, 40.3], [16, 41.8], [14, 42.7], [13.5, 43.7],
    [12.4, 44.6], [12.5, 45.4], [13.7, 45.6], [14.5, 45.2], [16, 43.5], [18.5, 42.3], [19.5, 41.5],
    [19.4, 40.5], [20.5, 39], [21.3, 37.7], [21.8, 36.8], [22.9, 36.5], [23.2, 37.4], [24, 37.8],
    [23, 39], [22.8, 40.4], [24, 40.1], [26, 40.8], [26.8, 40.4], [26.2, 39.4], [26.8, 38.3],
    [27.4, 37], [28.3, 36.7], [30.6, 36.7], [32.5, 36.1], [34, 36.3], [36, 36.8], [35.8, 35.5],
    [35.2, 33.5], [34.5, 31.7], [33, 31.1], [31.5, 31.5], [30, 31.2], [27.5, 31.1], [25, 31.7],
    [23, 32.6], [21.5, 32.9], [20, 32], [19.5, 30.5], [18, 30.5], [15.5, 31.6], [15, 32.4],
    [12.5, 32.9], [10.8, 33.5], [10.1, 34.3], [11, 35.3], [10.6, 36.4], [11, 37], [9.8, 37.3],
    [7, 37], [3, 36.9], [-1, 35.8], [-3, 35.2], [-5.3, 35.7]],
  // the Black Sea
  // prettier-ignore
  [[28, 41.3], [28, 43], [29, 45], [31, 47], [35.5, 46], [37, 45], [39, 44], [41.5, 42.5],
    [41, 41.2], [38, 41], [35, 42], [32, 41.5], [29, 41.2]],
  // the Caspian
  // prettier-ignore
  [[47.5, 45.5], [50, 47], [53, 46], [51, 44.5], [53, 42], [53.8, 39], [54, 37], [51, 36.7],
    [49, 37.6], [49.3, 40.3], [47.7, 42.8]],
  // the Red Sea
  // prettier-ignore
  [[32.6, 29.9], [33.6, 28.2], [35.5, 24], [37.3, 21], [37.5, 18.8], [39.5, 15.5], [41, 13],
    [43.2, 13], [42.7, 16.5], [41, 19], [39, 21.5], [37.2, 24.5], [35, 28], [34.9, 29.5],
    [34.3, 27.9]],
  // the Gulf
  // prettier-ignore
  [[48, 30], [50, 30], [51, 28], [54, 26.6], [57, 27], [58, 25.6], [56.3, 25.9], [54, 24.2],
    [51.5, 24.3], [51.4, 26], [50.5, 25.8], [50, 26.8], [48.5, 28.5]],
  // the ocean in the south
  // prettier-ignore
  [[60, 24], [58.7, 23.5], [59.8, 22.4], [57.8, 19], [55.2, 17.4], [52.2, 15.6], [49, 14.2],
    [48, 13], [60, 13]],
]

const ISLANDS: readonly (readonly Place[])[] = [
  // prettier-ignore
  [[12.5, 38], [15.5, 38.2], [15.1, 36.7], [12.5, 37.5]],
  // prettier-ignore
  [[8.3, 41], [9.6, 41], [9.6, 39.2], [8.5, 39]],
  // prettier-ignore
  [[8.7, 42.5], [9.4, 43], [9.4, 41.6], [8.8, 41.6]],
  // prettier-ignore
  [[23.6, 35.5], [26.3, 35.2], [24.8, 34.9]],
  // prettier-ignore
  [[32.4, 35.1], [34.5, 35.6], [33.6, 34.7], [32.5, 34.7]],
]

/** The Nile, the Tigris and the Euphrates. */
const RIVERS: readonly (readonly Place[])[] = [
  // prettier-ignore
  [[31.3, 31.5], [31.2, 30], [30.8, 28], [32.6, 26], [32.9, 24], [31.5, 21.5], [33, 19.5],
    [32.5, 15.6], [32.5, 13]],
  // prettier-ignore
  [[40, 38], [43, 36.3], [44.4, 33.3], [46, 32], [47.4, 31], [48.4, 30]],
  // prettier-ignore
  [[38, 38], [38.5, 36], [41, 34.5], [43.5, 33.3], [44.4, 32], [46, 31.2], [47.4, 31]],
]

const written = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`

/** A line through the middles between the places, bent at each: coasts have no corners. */
function curve(places: readonly Place[], isClosed: boolean): string {
  const points = places.map(([east, north]) => onMap(east, north))
  const middle = (index: number) => {
    const [a, b] = [points[index % points.length]!, points[(index + 1) % points.length]!]
    return written((a.x + b.x) / 2, (a.y + b.y) / 2)
  }
  const [first, last] = [points[0]!, points.at(-1)!]
  if (isClosed) {
    const bends = points.map((_, i) => {
      const next = points[(i + 1) % points.length]!
      return `Q${written(next.x, next.y)} ${middle(i + 1)}`
    })
    return `M${middle(0)}${bends.join('')}Z`
  }
  const bends = points
    .slice(1, -1)
    .map((point, i) => `Q${written(point.x, point.y)} ${middle(i + 1)}`)
  return `M${written(first.x, first.y)}${bends.join('')}L${written(last.x, last.y)}`
}

const all = (shapes: readonly (readonly Place[])[], isClosed: boolean) =>
  shapes.map((shape) => curve(shape, isClosed)).join('')

export const SEA_PATH = all(SEAS, true)
export const ISLAND_PATH = all(ISLANDS, true)
export const RIVER_PATH = all(RIVERS, false)
