/**
 * For the journey: the road to the next city, which stands small far ahead and grows as one types.
 * Around each city is a land of its own; setting off, one land gives way to the next.
 */
import { seededRandom } from '@/domain/drills/random'
import { CITIES, type CityId } from '@/domain/games/cities'
import { wayGone, type Journey } from '@/domain/games/journey'
import { showAbuZayd } from './abu-zayd'
import { AlHarith } from './al-harith'
import { paintCity } from './city'
import { CITY_PLANS } from './city-plans'
import { smoothNoise } from './noise'
import {
  fillDown,
  glow,
  paintClouds,
  paintCypress,
  paintPalm,
  paintRidge,
  paintSheet,
  paintStars,
  showTiled,
  type Brush,
  type Sheet,
  type Size,
} from './paint'
import { ROAD_LANDS, type RoadLand } from './road-lands'
import { towards, type Scene } from './scene'
import { HOURS, type HourId } from './valley-hours'

/** How fast each part of the land goes by, from the furthest. */
const SPEEDS = { far: 0.03, middle: 0.1, near: 0.5, front: 1 }
/** Pixels of road for a character typed. */
const STRIDE = 22
const FADE = 1500
/** Where the city stands, as shares of the window. */
const CITY_FOOT = 0.53
const CITY_TALL = 0.27
const SMALLEST = 0.16

interface Painted {
  id: CityId
  hourId: HourId
  /** How high the ground beside the road is, along its sheet. */
  crest: (x: number) => number
  rider: AlHarith
  hour: (typeof HOURS)[keyof typeof HOURS]
  sky: Sheet
  clouds: Sheet
  far: Sheet
  middle: Sheet
  city: Sheet
  near: Sheet
  front: Sheet
}

function paintOlive(brush: Brush, x: number, y: number, tall: number, colour: string) {
  brush.fillStyle = colour
  brush.fillRect(x - tall * 0.05, y - tall * 0.45, tall * 0.1, tall * 0.45)
  for (const [across, up, size] of [
    [-0.24, 0.55, 0.27],
    [0.22, 0.58, 0.29],
    [0, 0.75, 0.31],
  ] as const) {
    brush.beginPath()
    brush.arc(x + tall * across, y - tall * up, tall * size, 0, Math.PI * 2)
    brush.fill()
  }
}
const TREES = {
  palm: (brush: Brush, x: number, y: number, tall: number, colour: string, chance: number) =>
    paintPalm(brush, x, y, tall, colour, (chance - 0.5) * 0.35),
  cypress: (brush: Brush, x: number, y: number, tall: number, colour: string) =>
    paintCypress(brush, x, y, tall, colour),
  olive: (brush: Brush, x: number, y: number, tall: number, colour: string) =>
    paintOlive(brush, x, y, tall * 0.62, colour),
}

function paintSky(brush: Brush, size: Size, { hour, isCrescent }: RoadLand) {
  const { sky, stars, disc } = HOURS[hour]
  fillDown(brush, size, sky)
  paintStars(brush, { width: size.width, height: size.height * 0.5 }, stars, 71)
  // the city is on the left, so the light is on the right
  const [x, y] = [size.width * 0.84, size.height * Math.min(disc.y, 0.42)]
  const radius = size.height * disc.size
  glow(brush, x, y, radius * 9, disc.light, 'rgb(255 255 255 / 0%)')
  brush.fillStyle = disc.colour
  brush.beginPath()
  if (isCrescent) {
    brush.arc(x, y, radius, -Math.PI * 0.62, Math.PI * 0.62)
    // back along a flatter curve, which leaves a crescent
    brush.quadraticCurveTo(
      x + radius * 0.72,
      y,
      x + radius * Math.cos(Math.PI * 0.62),
      y - radius * Math.sin(Math.PI * 0.62),
    )
  } else brush.arc(x, y, radius, 0, Math.PI * 2)
  brush.fill()
}

function paintMountains(brush: Brush, size: Size, land: RoadLand) {
  const rise = 0.075 * land.height
  const line = paintRidge(brush, size, {
    ...{ seed: 12, base: 0.47 - rise * 0.55, rise, bumps: 4, octaves: 5 },
    stops: [
      [0, land.far[0]],
      [0.42, land.far[1]],
    ],
  })
  if (!land.hasSnow) return
  brush.save()
  brush.globalCompositeOperation = 'source-atop'
  const edge = smoothNoise(5, 40, 2)
  const level = size.height * (0.47 - rise * 0.75)
  brush.fillStyle = 'rgb(255 250 250 / 82%)'
  for (let x = 0; x < size.width; x += 3) {
    const deep = level - line(x) + (edge(x / size.width) - 0.5) * size.height * 0.05
    if (deep > 0) brush.fillRect(x, line(x), 3.5, deep * 0.8)
  }
  brush.restore()
}

function paintPlain(brush: Brush, size: Size, land: RoadLand) {
  const rise = 0.028 * Math.max(land.height, 0.5)
  paintRidge(brush, size, {
    ...{ seed: 23, base: 0.5 - rise * 0.4, rise, bumps: 5, octaves: 3 },
    stops: [
      [0, land.middle[0]],
      [0.3, land.middle[1]],
    ],
  })
  if (!land.water) return
  const [top, foot] = [size.height * 0.525, size.height * 0.62]
  const fill = brush.createLinearGradient(0, top, 0, foot)
  fill.addColorStop(0, land.water[0])
  fill.addColorStop(1, land.water[1])
  brush.fillStyle = fill
  brush.fillRect(0, top, size.width + 2, foot - top)
}

/** The ground beside the road, with its trees. */
function paintGround(brush: Brush, size: Size, land: RoadLand, isFront: boolean) {
  const [crest, foot] = isFront ? land.front : land.near
  const line = paintRidge(brush, size, {
    ...{ seed: isFront ? 47 : 35, base: isFront ? 0.74 : 0.575, rise: isFront ? 0.05 : 0.025 },
    ...{ bumps: isFront ? 3 : 5, octaves: 2 },
    stops: [
      [0, crest],
      [0.7, foot],
    ],
  })
  const random = seededRandom(isFront ? 81 : 77)
  const count = Math.ceil(land.count * (isFront ? 0.6 : 1.6))
  const colour = isFront ? land.front[1] : land.leaves
  for (let i = 0; i < count; i++) {
    // not at the edges, where a tree would be cut in two when the sheet begins again
    const x = size.width * (0.04 + 0.92 * random())
    const tall = size.height * (isFront ? 0.15 : 0.062) * (0.7 + random() * 0.6)
    TREES[land.trees](brush, x, line(x) + 4, tall, colour, random())
  }
  return line
}

export class Road implements Scene<Journey> {
  private size: Size = { width: 0, height: 0 }
  private sharpness = 1
  private now: Painted | null = null
  private before: Painted | null = null
  private fade = 0
  /** The city being gone to, or rested in. */
  private goal = -1
  private way = 1
  private wayBefore = 1
  private road = 0
  private time = 0

  fit(size: Size, sharpness: number) {
    this.size = size
    this.sharpness = sharpness
    this.before = null
    if (this.now) this.now = this.paint(this.goal, this.now.rider)
  }

  private paint(place: number, rider: AlHarith): Painted {
    const { size, sharpness } = this
    const { id } = CITIES[place]!
    const land = ROAD_LANDS[id]
    const plan = CITY_PLANS[id]
    const sheet = (across: number, paint: (brush: Brush, whole: Size) => void) =>
      paintSheet({ width: size.width * across, height: size.height }, sharpness, paint)
    const tall = size.height * CITY_TALL
    let crest: Painted['crest'] = () => size.height * 0.74
    const around = { width: tall * plan.wide * 2.5, height: tall * 1.35 }
    return {
      id,
      rider,
      hour: HOURS[land.hour],
      hourId: land.hour,
      crest: (x) => crest(x),
      sky: sheet(1, (brush, whole) => paintSky(brush, whole, land)),
      clouds: paintSheet({ width: size.width * 1.4, height: size.height }, 0.5, (brush, whole) =>
        paintClouds(brush, whole, {
          ...{ seed: 6 + place, count: 20, y: 0.17, spread: 0.24 },
          ...HOURS[land.hour].clouds,
        }),
      ),
      far: sheet(1.3, (brush, whole) => paintMountains(brush, whole, land)),
      middle: sheet(1.4, (brush, whole) => paintPlain(brush, whole, land)),
      city: paintSheet(around, sharpness, (brush, whole) =>
        paintCity(brush, whole.width / 2, whole.height - tall * 0.04, tall, plan),
      ),
      near: sheet(1.6, (brush, whole) => paintGround(brush, whole, land, false)),
      front: sheet(1.5, (brush, whole) => {
        crest = paintGround(brush, whole, land, true)
      }),
    }
  }

  move(ms: number, game: Journey) {
    this.time += ms
    const goal = game.phase === 'road' ? game.city + 1 : game.city
    if (goal !== this.goal) {
      this.before = this.now
      this.wayBefore = this.way
      this.fade = this.before ? FADE : 0
      this.goal = goal
      this.now = this.paint(goal, new AlHarith(game.phase === 'resting'))
      this.way = wayGone(game)
    }
    const way = towards(this.way, wayGone(game), ms, 500)
    const characters = 6 * Math.max(game.line.length, 30)
    this.road += Math.max(way - this.way, 0) * characters * STRIDE
    this.way = way
    this.now?.rider.move(ms, this.goingOf(game), this.size)
    this.fade = Math.max(this.fade - ms, 0)
    if (!this.fade) this.before = null
  }

  private goingOf({ phase, left, time }: Journey) {
    return { isResting: phase === 'resting', road: this.road, water: time ? left / time : 1 }
  }

  show(brush: Brush) {
    if (!this.now) return
    this.showLand(brush, this.now, this.way)
    if (this.before) {
      brush.save()
      brush.globalAlpha = this.fade / FADE
      this.showLand(brush, this.before, this.wayBefore)
      brush.restore()
    }
    this.showDust(brush, this.now.hour.motes)
  }

  /** The road is gone from right to left, as the line is read, so the land goes by to the right. */
  private showLand(brush: Brush, painted: Painted, way: number) {
    const { width, height } = this.size
    const tiled = (name: keyof typeof SPEEDS) =>
      showTiled(brush, painted[name], -this.road * SPEEDS[name], 0, width)
    brush.drawImage(painted.sky.image, 0, 0, width, height)
    showTiled(brush, painted.clouds, -this.time * 0.007, 0, width)
    tiled('far')
    tiled('middle')
    const { city } = painted
    // near its end a road seems to go quicker, as what is close grows faster
    const size = SMALLEST + (1 - SMALLEST) * way ** 1.6
    const x = width * (0.08 + 0.125 * way)
    brush.drawImage(
      city.image,
      ...([x - (city.width * size) / 2, height * CITY_FOOT - city.height * size * 0.97] as const),
      ...([city.width * size, city.height * size] as const),
    )
    tiled('near')
    const { id, front, crest, hourId, rider } = painted
    const along = (across: number) => {
      const place = (across - this.road * SPEEDS.front) % front.width
      return crest(place < 0 ? place + front.width : place)
    }
    if (!rider.isAway) tiled('front')
    rider.show(brush, this.size, hourId, along)
    if (rider.isAway) tiled('front')
    // he is seen as al-Ḥārith comes near
    showAbuZayd(brush, this.size, id, this.time, Math.min(Math.max(rider.arrival * 2 - 0.4, 0), 1))
  }

  /** Dust and seeds in the wind. */
  private showDust(brush: Brush, colour: string) {
    const { width, height } = this.size
    brush.fillStyle = colour
    for (let i = 0; i < 40; i++) {
      const [a, b] = [(i * 0.618) % 1, (i * 0.377) % 1]
      const x = (a + this.time * 0.000013 * (1 + b) + this.road * 0.0004 * (1 + b)) % 1
      const y = 0.35 + 0.6 * b + 0.015 * Math.sin(this.time * 0.0009 + i)
      brush.globalAlpha = 0.25 + 0.3 * Math.sin(this.time * 0.0013 + i * 2) ** 2
      brush.fillRect(x * width, y * height, 1.5 + a * 1.6, 1.5 + a * 1.6)
    }
    brush.globalAlpha = 1
  }
}
