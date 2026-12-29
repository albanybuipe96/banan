import { describe, expect, it, vi } from 'vitest'
import type { Journey } from '@/domain/games/journey'
import { AlHarith, TRAVELLER_COLOURS } from '@/scenery/al-harith'
import { headOf, legOf } from '@/scenery/camel'
import { Road } from '@/scenery/road'
import { fakeBrush, withFakeCanvas } from '../../helpers/fake-brush'

withFakeCanvas()

const SIZE = { width: 1440, height: 900 }
const LEVEL = () => 660
const onRoad = (road: number, water = 1) => ({ isResting: false, road, water })
const AT_REST = { isResting: true, road: 0, water: 1 }

/** Lets time pass in small parts, with so much road in each. */
function ride(him: AlHarith, seconds: number, pixels = 0, water = 1) {
  let road = 0
  for (let ms = 0; ms < seconds * 1000; ms += 20) {
    him.move(20, onRoad(road, water), SIZE)
    road += pixels
  }
}

describe('al-Ḥārith on the road', () => {
  it('goes as far as is typed, and stands when nothing is', () => {
    const him = new AlHarith(false)
    ride(him, 2, 3)
    const { step, stride } = him.pose
    expect(step).toBeGreaterThan(1.5)
    expect(stride).toBeGreaterThan(0.95)
    him.move(20, onRoad(0), SIZE)
    ride(him, 4)
    expect(him.pose.stride).toBeLessThan(0.01)
    expect(him.pose.step).toBeCloseTo(step)
  })

  it('has feet that stay where they are put while the ground goes by', () => {
    const him = new AlHarith(false)
    const leg = {
      hip: [0, -0.56],
      bends: 1,
      folded: [
        [0, 0],
        [0, 0],
      ],
      thick: 0.1,
    } as const
    ride(him, 1, 4)
    const { measure } = him.placeIn(SIZE, LEVEL)
    const pose = { ...him.pose, stride: 1 }
    // while a foot is down it goes back about as far as the ground does
    const from = legOf(leg, 0.05, pose).foot
    const to = legOf(leg, 0.55, pose).foot
    expect([from[1], to[1]]).toEqual([0, 0])
    expect((to[0] - from[0]) * measure).toBeGreaterThan(20)
    expect(legOf(leg, 0.8, pose).foot[1]).toBeLessThan(-0.05)
  })

  it('has legs that keep their length at every step', () => {
    const { pose } = new AlHarith(false)
    const leg = {
      hip: [0, -0.56],
      bends: -1,
      folded: [
        [0, 0],
        [0, 0],
      ],
      thick: 0.1,
    } as const
    for (let step = 0; step < 1; step += 0.05) {
      const { hip, joint, foot } = legOf(leg, step, { ...pose, stride: 1 })
      expect(Math.hypot(joint[0] - hip[0], joint[1] - hip[1])).toBeCloseTo(0.29, 1)
      expect(Math.hypot(foot[0] - joint[0], foot[1] - joint[1])).toBeCloseTo(0.3, 1)
      // the knee of a foreleg points ahead, to the left
      expect(joint[0]).toBeLessThanOrEqual((hip[0] + foot[0]) / 2 + 0.001)
    }
  })

  it('has a camel that hangs its head as the water goes, and an emptier skin', () => {
    const [fresh, dry] = [new AlHarith(false), new AlHarith(false)]
    ride(fresh, 5, 2, 1)
    ride(dry, 5, 2, 0.05)
    expect(headOf(dry.pose)[1]).toBeGreaterThan(headOf(fresh.pose)[1] + 0.2)
    expect(dry.pose.water).toBeCloseTo(0.05, 1)
    expect(fresh.pose.tired).toBe(0)
  })

  it('stands on the ground, whatever its height', () => {
    const him = new AlHarith(false)
    expect(him.placeIn(SIZE, () => 700).y - him.placeIn(SIZE, () => 600).y).toBeCloseTo(100)
  })
})

describe('al-Ḥārith at a city', () => {
  it('rides away to it, and only then does the camel kneel', () => {
    const him = new AlHarith(false)
    ride(him, 1, 3)
    expect(him.isAway).toBe(false)
    const start = him.placeIn(SIZE, LEVEL)
    let last = start
    for (let ms = 0; ms < 5000; ms += 20) {
      him.move(20, AT_REST, SIZE)
      const now = him.placeIn(SIZE, LEVEL)
      expect(now.x).toBeLessThanOrEqual(last.x)
      expect(last.x - now.x).toBeLessThan(8)
      expect(him.pose.knelt).toBe(0)
      last = now
    }
    for (let ms = 0; ms < 2000; ms += 20) him.move(20, AT_REST, SIZE)
    expect(him.pose.knelt).toBe(1)
    expect(him.isAway).toBe(true)
    const end = him.placeIn(SIZE, LEVEL)
    expect(end.measure).toBeLessThan(start.measure * 0.5)
    expect(end.x).toBeLessThan(SIZE.width * 0.4)
  })

  it('is there already where a journey begins', () => {
    const him = new AlHarith(true)
    him.move(20, AT_REST, SIZE)
    expect(him.pose.knelt).toBe(1)
  })

  it('is drawn whole in every light, and leaves the brush as it was', () => {
    for (const hour of Object.keys(TRAVELLER_COLOURS) as (keyof typeof TRAVELLER_COLOURS)[]) {
      for (const isThere of [true, false]) {
        const { brush, made } = fakeBrush()
        new AlHarith(isThere).show(brush, SIZE, hour, LEVEL)
        const count = (name: string) => made.filter((one) => one.name === name).length
        expect(count('fill')).toBeGreaterThan(20)
        expect(count('save')).toBe(count('restore'))
      }
    }
  })
})

describe('the road', () => {
  it('has him in it, and he goes on when more is typed', () => {
    const road = new Road()
    road.fit(SIZE, 1)
    const game = {
      ...{ phase: 'road', city: 0, lines: 0, line: 'باب تين سلام', typed: 0, lives: 3 },
      ...{ time: 1000, left: 1000 },
    } as unknown as Journey
    const show = vi.spyOn(AlHarith.prototype, 'show')
    const move = vi.spyOn(AlHarith.prototype, 'move')
    for (let i = 0; i < 20; i++) road.move(20, { ...game, typed: i ? 5 : 0, left: 400 })
    road.show(fakeBrush().brush)
    expect(show).toHaveBeenCalledTimes(1)
    const goings = move.mock.calls.map(([, going]) => going)
    expect(goings.at(-1)!.road).toBeGreaterThan(goings[0]!.road)
    expect(goings.at(-1)!.water).toBeCloseTo(0.4)
    vi.restoreAllMocks()
  })
})
