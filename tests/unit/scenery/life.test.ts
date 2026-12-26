import { describe, expect, it } from 'vitest'
import { NO_LIFE } from '@/scenery/backdrop'
import { birdsAt, showBird, showFoldedBird, type Bird } from '@/scenery/birds'
import { leapAt, showFish } from '@/scenery/fish'
import { Stars } from '@/scenery/stars'
import { Valley } from '@/scenery/valley'
import { SHORE } from '@/scenery/valley-lands'
import { fakeBrush, withFakeCanvas } from '../../helpers/fake-brush'

withFakeCanvas()

const SIZE = { width: 1440, height: 900 }
const all = (amount: 'few' | 'many', time: number): Bird[] => [
  ...birdsAt(amount, 'far', SIZE, time),
  ...birdsAt(amount, 'near', SIZE, time),
]
const FIVE_MINUTES = 300_000

describe('the birds', () => {
  it('are there when they are wanted, and more of them when many are', () => {
    const seen = (amount: 'few' | 'many') => {
      let sum = 0
      for (let time = 0; time < FIVE_MINUTES; time += 1000) sum += all(amount, time).length
      return sum / (FIVE_MINUTES / 1000)
    }
    expect(birdsAt('none', 'near', SIZE, 5000)).toEqual([])
    expect(seen('few')).toBeGreaterThan(3)
    expect(seen('many')).toBeGreaterThan(seen('few') * 1.8)
  })

  it('fly in the sky, over the lake, and both ways in their time', () => {
    const ways = new Set<number>()
    for (let time = 0; time < FIVE_MINUTES * 2; time += 500) {
      for (const bird of all('many', time)) {
        ways.add(bird.turns)
        expect(bird.y).toBeGreaterThan(-20)
        expect(bird.y).toBeLessThan(SIZE.height * SHORE)
      }
    }
    expect([...ways].sort()).toEqual([-1, 1])
  })

  it('never jump: a flock turns back only where it is out of sight', () => {
    const inside = ({ x }: Bird) => x > 60 && x < SIZE.width - 60
    for (let time = 0; time < FIVE_MINUTES; time += 50) {
      const next = all('many', time + 50)
      for (const bird of all('many', time).filter(inside)) {
        const nearest = Math.min(...next.map(({ x, y }) => Math.hypot(x - bird.x, y - bird.y)))
        expect(nearest).toBeLessThan(6)
      }
    }
  })

  it('leave the brush as they found it', () => {
    const { brush, made } = fakeBrush()
    const [bird] = all('many', 9000)
    showBird(brush, bird!, '#123')
    showFoldedBird(brush, bird!, { pale: '#fff', full: '#a80', line: '#eee' })
    const count = (name: string) => made.filter((one) => one.name === name).length
    expect(count('save')).toBe(2)
    expect(count('restore')).toBe(2)
  })
})

describe('the fish', () => {
  const COLOURS = { under: '#134', leaping: '#fa0', ring: '#fff' }
  const drawn = (amount: 'none' | 'few' | 'many', time: number) => {
    const { brush, made } = fakeBrush()
    showFish(brush, SIZE, { time, road: 40, amount }, COLOURS)
    return made
  }

  it('are there when they are wanted, all in the lake', () => {
    expect(drawn('none', 100)).toEqual([])
    const places = (amount: 'few' | 'many') =>
      drawn(amount, 6500).filter(({ name }) => name === 'translate')
    expect(places('many').length).toBeGreaterThan(places('few').length)
    for (const { args } of places('many')) {
      const y = args[1] as number
      expect(y).toBeGreaterThan(SIZE.height * SHORE)
      expect(y).toBeLessThan(SIZE.height * 0.82)
    }
  })

  it('leap out of the water and into it again, and not all the time', () => {
    let [out, rest] = [0, 0]
    for (let time = 0; time < 60_000; time += 50) {
      const leap = leapAt('few', SIZE, time)
      if (!leap?.isOut) {
        rest++
        continue
      }
      out++
      expect(leap.above).toBeGreaterThanOrEqual(0)
      expect(leap.y).toBeGreaterThan(SIZE.height * SHORE)
    }
    expect(out).toBeGreaterThan(100)
    expect(rest).toBeGreaterThan(out * 3)
    expect(leapAt('few', SIZE, 7000)!.above).toBeCloseTo(0)
    expect(leapAt('few', SIZE, 7000 + 575)!.above).toBeGreaterThan(20)
    expect(leapAt('none', SIZE, 100)).toBeNull()
  })
})

describe('the backgrounds', () => {
  it.each([
    ['the valley', () => new Valley(), { birds: 'none', fish: 'few' }],
    ['the stars', () => new Stars(), { birds: 'few', fish: 'none' }],
  ] as const)('keep them, and are shown often enough for them: %s', (_, make, life) => {
    const backdrop = make()
    backdrop.fit(SIZE, 1)
    const count = () => {
      const { brush, made } = fakeBrush()
      backdrop.show(brush)
      return made.length
    }
    const without = count()
    backdrop.keep(life)
    expect(backdrop.isLively).toBe(true)
    expect(count()).toBeGreaterThan(without)
    backdrop.keep(NO_LIFE)
    expect(backdrop.isLively).toBe(false)
    expect(count()).toBe(without)
  })
})
