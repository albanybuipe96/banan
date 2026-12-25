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
  ...{ height: 1, hasSnow: false, water: null, count: 6 },
  ...rest,
})
const waterAt = (hour: HourId) => ({ water: HOURS[hour].water })

export const ROAD_LANDS: Readonly<Record<CityId, RoadLand>> = {
  // black stone and palm groves
  madinah: land(
    'dawn',
    [
      ['#8d86a4', '#d9bcc0'],
      ['#6f6480', '#c0a3a2'],
      ['#b78f74', '#8a6a5c'],
      ['#6d5148', '#3b2b30'],
    ],
    { trees: 'palm', count: 13, leaves: '#3f5a48', height: 0.9 },
  ),
  // bare mountains close on every side
  makkah: land(
    'dusk',
    [
      ['#74466e', '#c9777a'],
      ['#55325c', '#93566a'],
      ['#5a3450', '#3d2342'],
      ['#331c38', '#170d20'],
    ],
    { trees: 'palm', count: 2, leaves: '#2a1732', height: 1.9 },
  ),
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
  kufah: land(
    'dusk',
    [
      ['#80528a', '#d98a80'],
      ['#6a4670', '#b8707a'],
      ['#4d3254', '#362444'],
      ['#291a38', '#120c1e'],
    ],
    { trees: 'palm', count: 9, leaves: '#1f1430', height: 0.3, ...waterAt('dusk') },
  ),
  baghdad: land(
    'night',
    [
      ['#2c4a72', '#4b7391'],
      ['#1f3c5e', '#35607c'],
      ['#12304a', '#0c2238'],
      ['#0a1c2e', '#040c16'],
    ],
    { trees: 'palm', count: 9, leaves: '#071624', height: 0.35, ...waterAt('night') },
  ),
  // a mountain over the orchards
  dimashq: land(
    'dawn',
    [
      ['#8c93b4', '#d7c2c8'],
      ['#6f8c92', '#b9c1b4'],
      ['#5d8f68', '#467a5a'],
      ['#2f6450', '#173b34'],
    ],
    { trees: 'cypress', count: 12, leaves: '#24543f', height: 1.7, hasSnow: true },
  ),
  quds: land(
    'day',
    [
      ['#8fb0b8', '#cfdccb'],
      ['#9db083', '#cbd0a0'],
      ['#a9ab72', '#8a9560'],
      ['#6b8250', '#37532f'],
    ],
    { trees: 'olive', count: 13, leaves: '#5c7a4a', height: 0.8 },
  ),
  fustat: land(
    'dusk',
    [
      ['#99628a', '#e79a80'],
      ['#7c4e6c', '#cc7f74'],
      ['#54385a', '#3a2848'],
      ['#2b1c3a', '#130c20'],
    ],
    { trees: 'palm', count: 12, leaves: '#201534', height: 0.35, ...waterAt('dusk') },
  ),
  qayrawan: land(
    'day',
    [
      ['#b9c0b4', '#e2dcc0'],
      ['#cdbb8a', '#e2d2a0'],
      ['#d3b678', '#b8975c'],
      ['#a07f4a', '#66502f'],
    ],
    { trees: 'olive', count: 5, leaves: '#6f7d48', height: 0.4 },
  ),
  qurtubah: land(
    'dusk',
    [
      ['#6a5088', '#d68484'],
      ['#4c4470', '#a0687e'],
      ['#37405c', '#262f4a'],
      ['#1d2440', '#0b0f20'],
    ],
    { trees: 'cypress', count: 12, leaves: '#151b34', height: 1.1, ...waterAt('dusk') },
  ),
}
