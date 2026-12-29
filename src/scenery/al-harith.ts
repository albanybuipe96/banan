/**
 * Al-Ḥārith b. Hammām on the journey. On the road he rides over the ground beside it, at the right, as the land
 * goes by: he moves as far as is typed, and stands when nothing is. Come to a city, he rides away to it,
 * the camel kneels, and he waits on his feet until one sets off again.
 */
import { paintCamel, type CamelColours, type CamelPose } from './camel'
import type { Brush, Size } from './paint'
import { paintRiding, paintStanding, type RiderColours } from './rider'
import { towards } from './scene'
import type { HourId } from './valley-hours'

interface TravellerColours {
  camel: CamelColours
  rider: RiderColours
}
const colours = (
  [hide, shade, blanket, skin]: readonly [string, string, string, string],
  [cloak, fold, turban]: readonly [string, string, string],
  trim: string,
): TravellerColours => ({
  camel: { hide, shade, blanket, skin, trim },
  rider: { cloak, fold, turban, trim },
})
/** The two of them in the light of each hour. */
export const TRAVELLER_COLOURS: Readonly<Record<HourId, TravellerColours>> = {
  dawn: colours(
    ['#8a6350', '#634539', '#74343c', '#4a3029'],
    ['#f3e2d2', '#c9a899', '#fbf0e4'],
    '#d6a862',
  ),
  day: colours(
    ['#9a6b42', '#6f4a2e', '#7c2f34', '#5a3a26'],
    ['#f4ecd8', '#cdbb94', '#fffaf0'],
    '#d9b25f',
  ),
  dusk: colours(
    ['#8a5058', '#5c3346', '#40203f', '#35192f'],
    ['#e8b49c', '#a96f72', '#f6cdb0'],
    '#eab067',
  ),
  night: colours(
    ['#5f7a94', '#3c546d', '#24384f', '#1b2c40'],
    ['#c6d7e6', '#869fb8', '#dfeaf3'],
    '#cdb377',
  ),
}

/** Milliseconds from the road to the city's gate, and for the camel to kneel there. */
const RIDES_IN = 5200
const KNEELS_IN = 1300
/** A whole step takes it so far, in its own measure. */
const STEP = 0.95
/** Where he rides, and where he waits, as shares of the window. */
const ON_ROAD = 0.9
const AT_CITY = { x: 0.345, y: 0.632, size: 0.44 }

/** How the journey goes, as far as he is concerned. */
export interface Going {
  isResting: boolean
  /** How far the ground beside the road has gone by, in pixels. */
  road: number
  /** What is left of the water, from 0 to 1. */
  water: number
}

export class AlHarith {
  private step = 0
  private stride = 0
  private tired = 0
  private water = 1
  private road: number | null = null
  private time = 0
  /** Milliseconds since he came to the city; on the road, less than 0. */
  private rested = -1

  /** @param isThere he begins at the city, and hasn't just come to it. */
  constructor(isThere: boolean) {
    if (isThere) this.rested = RIDES_IN + KNEELS_IN
  }

  /** The length of his measure in pixels: the height of the hump. */
  private static measure = ({ width, height }: Size) => Math.min(height * 0.15, width * 0.098)

  /** How far he has ridden from the road to the gate, slower at its ends. */
  private get arrived() {
    const part = Math.min(Math.max(this.rested / RIDES_IN, 0), 1)
    return part * part * (3 - 2 * part)
  }
  private get knelt() {
    const part = Math.min(Math.max((this.rested - RIDES_IN) / KNEELS_IN, 0), 1)
    return part * part * (3 - 2 * part)
  }

  move(ms: number, { isResting, road, water }: Going, size: Size) {
    this.time += ms
    const gone = this.road === null ? 0 : Math.max(road - this.road, 0)
    this.road = road
    const before = this.arrived
    if (isResting) this.rested = Math.max(this.rested, 0) + ms
    const ridden = (this.arrived - before) * size.width * (ON_ROAD - AT_CITY.x)
    const measure = AlHarith.measure(size) * (1 - this.arrived * (1 - AT_CITY.size))
    const steps = (gone + ridden) / measure / STEP
    this.step += steps
    // into its stride at once, and out of it slowly, so that it doesn't stop between two letters
    const isGoing = steps > ms * 0.00005
    this.stride = towards(this.stride, isGoing ? 1 : 0, ms, isGoing ? 160 : 420)
    const thirst = isResting ? 0 : Math.min(Math.max((0.45 - water) / 0.4, 0), 1)
    this.tired = towards(this.tired, thirst, ms, 900)
    this.water = towards(this.water, isResting ? 1 : water, ms, 300)
  }

  /** How far he has come from the road to the city's gate, from 0 to 1. */
  get arrival() {
    return this.arrived
  }
  /** He has left the road, and what stands beside it is before him. */
  get isAway() {
    return this.arrived > 0.06
  }
  get pose(): CamelPose {
    const { step, stride, tired, water, time, knelt } = this
    return { step, stride, tired, water, time, knelt }
  }

  /** Where his camel stands, and how large he is there. */
  placeIn(size: Size, crest: (x: number) => number) {
    const { arrived } = this
    const start = size.width * ON_ROAD
    const x = start + (size.width * AT_CITY.x - start) * arrived
    const ground = crest(x) + size.height * 0.012
    return {
      x,
      y: ground + (size.height * AT_CITY.y - ground) * arrived,
      measure: AlHarith.measure(size) * (1 - arrived * (1 - AT_CITY.size)),
    }
  }

  /** @param crest how high the ground beside the road is, at a place in the window. */
  show(brush: Brush, size: Size, hour: HourId, crest: (x: number) => number) {
    const { camel, rider } = TRAVELLER_COLOURS[hour]
    const { pose } = this
    const { x, y, measure } = this.placeIn(size, crest)
    // he is in the saddle until the camel is nearly down
    const down = Math.min(Math.max((pose.knelt - 0.75) / 0.25, 0), 1)
    brush.save()
    brush.translate(x, y)
    brush.scale(measure, measure)
    const { globalAlpha } = brush
    paintCamel(brush, pose, camel)
    if (down < 1) {
      brush.globalAlpha = globalAlpha * (1 - down)
      paintRiding(brush, pose, rider)
    }
    if (down > 0) {
      brush.globalAlpha = globalAlpha * down
      brush.translate(-1.05, 0.02)
      paintStanding(brush, pose.time, rider)
    }
    brush.restore()
  }
}
