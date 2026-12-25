/** The land around each city of the journey, and the hour one comes to it. */
import type { CityId } from '@/domain/games/cities'
import { HOURS, type HourId } from './valley-hours'

type Slope = readonly [crest: string, foot: string]

export interface RoadLand {
  hour: HourId
  /** From the mountains far away to the ground beside the road. */
  far: Slope
  middle: Slope
  near: Slope
  front: Slope
  /** How high and how sharp the mountains are. */
  height: number
  hasSnow: boolean
  isCrescent: boolean
  /** A river between the mountains and the road. */
  water: Slope | null
  trees: 'palm' | 'cypress' | 'olive'
  /** How many stand in each stretch of the near ground. */
  count: number
  leaves: string
}

const land = (
  hour: HourId,
  [far, middle, near, front]: readonly [Slope, Slope, Slope, Slope],
  rest: Partial<RoadLand> & Pick<RoadLand, 'trees' | 'leaves'>,
): RoadLand => ({
  ...{ hour, far, middle, near, front },
  ...{ height: 1, hasSnow: false, isCrescent: false, water: null, count: 6 },
  ...rest,
})
const waterAt = (hour: HourId) => ({ water: HOURS[hour].water })

export const ROAD_LANDS: Readonly<Record<CityId, RoadLand>> = {
  // palms by the water
  basrah: land(
    'day',
    [
      ['#a9c3c4', '#d6e3d8'],
      ['#8fb29a', '#c2d3ac'],
      ['#7da36c', '#5c8a58'],
      ['#3f7350', '#1d4a3a'],
    ],
    { trees: 'palm', count: 15, leaves: '#285f44', height: 0.3, ...waterAt('day') },
  ),
  // high among bare mountains
  sanaa: land(
    'dawn',
    [
      ['#93839c', '#dcbcb8'],
      ['#7d6a78', '#c8a598'],
      ['#a98a68', '#7f6a50'],
      ['#5f4f42', '#352a2a'],
    ],
    { trees: 'cypress', count: 7, leaves: '#4a5a40', height: 1.8 },
  ),
  // where the plain ends and the mountains begin
  hulwan: land(
    'dusk',
    [
      ['#74466e', '#c9777a'],
      ['#55325c', '#93566a'],
      ['#5a3450', '#3d2342'],
      ['#331c38', '#170d20'],
    ],
    { trees: 'olive', count: 10, leaves: '#2a1732', height: 1.5 },
  ),
  // the Nile meets the sea
  dimyat: land(
    'day',
    [
      ['#a9c8cc', '#d9e8dc'],
      ['#9cc0a4', '#cfdcb4'],
      ['#8fb070', '#6a9458'],
      ['#4a7f58', '#22503e'],
    ],
    { trees: 'palm', count: 12, leaves: '#2e6a48', height: 0.2, ...waterAt('day') },
  ),
  // the night of the maqāmah: its moon like an amulet of silver
  kufah: land(
    'night',
    [
      ['#2c4a72', '#4b7391'],
      ['#1f3c5e', '#35607c'],
      ['#12304a', '#0c2238'],
      ['#0a1c2e', '#040c16'],
    ],
    {
      trees: 'palm',
      count: 9,
      leaves: '#071624',
      height: 0.35,
      isCrescent: true,
      ...waterAt('night'),
    },
  ),
  // snow over the orchards
  maraghah: land(
    'dawn',
    [
      ['#8c93b4', '#d7c2c8'],
      ['#6f8c92', '#b9c1b4'],
      ['#5d8f68', '#467a5a'],
      ['#2f6450', '#173b34'],
    ],
    { trees: 'cypress', count: 12, leaves: '#24543f', height: 1.7, hasSnow: true },
  ),
}
