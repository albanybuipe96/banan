import { describe, expect, it } from 'vitest'
import { bendAt, lensMap, type Pane } from '@/components/glass/lens-map'

const PANE: Pane = { width: 120, height: 80, radius: 20, bevel: 16 }
const pixels = lensMap(PANE)
/** Which way the glass looks from a point: sideways and down, 0 for straight on. */
const lookAt = (x: number, y: number) => {
  const at = (y * PANE.width + x) * 4
  return [pixels[at]! - 128, pixels[at + 1]! - 128]
}

describe('the lens of a pane', () => {
  it('bends light over the bevel, more towards the edge, and not at all inside', () => {
    const bends = [0, 0.2, 0.4, 0.6, 0.8, 1].map(bendAt)
    expect(bends).toEqual([...bends].sort((a, b) => b - a))
    expect(bends[0]).toBeGreaterThan(0.3)
    expect(bends.at(-1)).toBe(0)
  })

  it('looks inwards from every side, and straight through the middle', () => {
    expect(lookAt(60, 40)).toEqual([0, 0])
    expect(lookAt(1, 40)[0]).toBeGreaterThan(40)
    expect(lookAt(118, 40)[0]).toBeLessThan(-40)
    expect(lookAt(60, 1)[1]).toBeGreaterThan(40)
    expect(lookAt(60, 78)[1]).toBeLessThan(-40)
    // straight in from a side, both ways from a corner
    expect(lookAt(1, 40)[1]).toBe(0)
    const [across, down] = lookAt(8, 8)
    expect(across).toBeGreaterThan(10)
    expect(down).toBe(across)
  })
})
