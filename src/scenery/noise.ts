/** Chance made smooth, for the lines of hills and clouds. It meets itself at its ends, to be tiled. */
import { seededRandom } from '@/domain/drills/random'

/** @returns a line over 0 to 1, from 0 to 1, with `bumps` ups and downs and finer ones on them. */
export function smoothNoise(seed: number, bumps: number, octaves = 4): (x: number) => number {
  const random = seededRandom(seed)
  const layers = Array.from({ length: octaves }, (_, index) =>
    Array.from({ length: bumps * 2 ** index }, random),
  )
  const most = layers.reduce((sum, _, index) => sum + 0.5 ** index, 0)
  return (x) => {
    const sum = layers.reduce((total, values, index) => {
      const place = (((x % 1) + 1) % 1) * values.length
      const from = Math.floor(place)
      const part = place - from
      const ease = part * part * (3 - 2 * part)
      const [a, b] = [values[from % values.length]!, values[(from + 1) % values.length]!]
      return total + (a + (b - a) * ease) * 0.5 ** index
    }, 0)
    return sum / most
  }
}
