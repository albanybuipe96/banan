import { describe, expect, it } from 'vitest'
import { ABU_ZAYD } from '@/content/abu-zayd'
import { MAQAMAT } from '@/content/maqamat'
import { CITIES } from '@/domain/games/cities'
import type { Journey } from '@/domain/games/journey'
import { GUISES, showAbuZayd } from '@/scenery/abu-zayd'
import { Road } from '@/scenery/road'
import { fakeBrush, withFakeCanvas } from '../../helpers/fake-brush'

withFakeCanvas()

const SIZE = { width: 1440, height: 900 }
const SANAA = 1

/** Everything painted by the scene in one picture. */
function painted(show: (brush: CanvasRenderingContext2D) => void) {
  const { brush, made } = fakeBrush()
  show(brush)
  return made
}
/** The turban of the preacher of Ṣanʿāʾ is of a colour that nothing else has. */
const isThere = (road: Road) =>
  painted((brush) => road.show(brush)).some(
    ({ name, args }) => name === 'fillStyle' && args[0] === '#d9cbb0',
  )

const game = (part: Partial<Journey>) =>
  ({
    ...{ phase: 'road', city: 0, lines: 5, line: 'باب تين سلام', typed: 11, lives: 3 },
    ...{ time: 1000, left: 1000, ...part },
  }) as unknown as Journey

describe('Abū Zayd', () => {
  it('is someone else in each city whose maqāmah is typed, in the words of the book', () => {
    for (const { id } of CITIES) {
      expect(GUISES[id] !== null, id).toBe(id in MAQAMAT)
      expect(id in ABU_ZAYD, id).toBe(id in MAQAMAT)
    }
    const all = Object.values(GUISES).filter(Boolean)
    expect(new Set(all).size).toBe(all.length)
  })

  it('is drawn whole at any moment, and leaves the brush as it was', () => {
    for (const { id } of CITIES) {
      for (const time of [0, 300, 1700, 98765]) {
        const made = painted((brush) => showAbuZayd(brush, SIZE, id, time, 1))
        const count = (name: string) => made.filter((one) => one.name === name).length
        if (GUISES[id]) expect(count('fill'), id).toBeGreaterThan(12)
        else expect(made).toEqual([])
        expect(count('save')).toBe(count('restore'))
      }
    }
  })

  it('isn’t on the road, and is seen once al-Ḥārith comes near', () => {
    const road = new Road()
    road.fit(SIZE, 1)
    for (let i = 0; i < 50; i++) road.move(20, game({}))
    expect(isThere(road)).toBe(false)
    const resting = game({ phase: 'resting', city: SANAA, lines: 0, typed: 0, line: '' })
    for (let ms = 0; ms < 400; ms += 20) road.move(20, resting)
    expect(isThere(road)).toBe(false)
    for (let ms = 0; ms < 5000; ms += 20) road.move(20, resting)
    expect(isThere(road)).toBe(true)
  })

  it('is there from the first where a journey begins in his city', () => {
    const road = new Road()
    road.fit(SIZE, 1)
    road.move(20, game({ phase: 'resting', city: SANAA }))
    expect(isThere(road)).toBe(true)
  })
})
