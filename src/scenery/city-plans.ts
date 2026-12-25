/**
 * What each city of the journey looks like, in a few strokes: not as in a photograph, but so that no two
 * are alike.
 */
import type { CityId } from '@/domain/games/cities'

export interface Landmark {
  kind: 'dome' | 'round' | 'square' | 'tower' | 'hall'
  /** Its middle, and its size, in the city's height. */
  x: number
  size: number
  colour?: string
}

export interface CityLook {
  wall: string
  shade: string
  /** The houses further away. */
  back: string
  dome: string
  domeShade: string
  roof: string
  window: string
  isLit: boolean
}

export interface CityPlan {
  seed: number
  /** Half its width, in its height. */
  wide: number
  isWalled: boolean
  landmarks: readonly Landmark[]
  look: CityLook
}

const mark = (kind: Landmark['kind'], x: number, size: number, colour?: string): Landmark => ({
  ...{ kind, x, size },
  ...(colour ? { colour } : {}),
})

const DUSK = { window: '#ffd58a', isLit: true }

export const CITY_PLANS: Readonly<Record<CityId, CityPlan>> = {
  basrah: {
    ...{ seed: 15, wide: 1.3, isWalled: false },
    landmarks: [
      mark('dome', -0.45, 0.42, '#5fa8a4'),
      mark('dome', 0.36, 0.3, '#5fa8a4'),
      mark('round', 0, 0.95),
    ],
    look: {
      ...{
        wall: '#e8cf9f',
        shade: '#b08f63',
        back: '#cdb183',
        dome: '#5fa8a4',
        domeShade: '#2f6f74',
      },
      ...{ roof: '#a9804f', window: '#7a5c3d', isLit: false },
    },
  },
  sanaa: {
    ...{ seed: 4, wide: 1.25, isWalled: true },
    // its tall houses, with white around the windows
    landmarks: [
      mark('tower', -0.85, 0.72),
      mark('tower', -0.52, 0.94),
      mark('tower', -0.2, 0.7),
      mark('round', 0.12, 1.02),
      mark('tower', 0.44, 0.84),
      mark('tower', 0.72, 0.66),
      mark('tower', 0.98, 0.78),
    ],
    look: {
      ...{
        wall: '#c99a74',
        shade: '#84584c',
        back: '#b0805f',
        dome: '#f0e2cc',
        domeShade: '#a88a78',
      },
      ...{ roof: '#84584c', window: '#5d3f3c', isLit: false },
    },
  },
  hulwan: {
    ...{ seed: 9, wide: 1.2, isWalled: true },
    landmarks: [
      mark('dome', -0.3, 0.44),
      mark('hall', 0.45, 0.8),
      mark('square', -0.86, 0.84),
      mark('dome', 0.95, 0.26),
    ],
    look: {
      ...{
        wall: '#95605e',
        shade: '#4d2f48',
        back: '#6f4454',
        dome: '#b0705f',
        domeShade: '#57334a',
      },
      ...{ roof: '#5d394a', ...DUSK },
    },
  },
  dimyat: {
    ...{ seed: 46, wide: 1.35, isWalled: false },
    landmarks: [
      mark('hall', 0.25, 0.95, '#b07a52'),
      mark('square', -0.42, 0.9),
      mark('round', 0.9, 0.8),
      mark('dome', -0.95, 0.3),
    ],
    look: {
      ...{
        wall: '#f3e8cf',
        shade: '#bca582',
        back: '#dccba8',
        dome: '#f7f0df',
        domeShade: '#b9a78a',
      },
      ...{ roof: '#b07a52', window: '#7d6648', isLit: false },
    },
  },
  kufah: {
    ...{ seed: 21, wide: 1.15, isWalled: true },
    landmarks: [mark('hall', -0.1, 1.2, '#17253f'), mark('square', 0.68, 0.92)],
    look: {
      ...{
        wall: '#34496a',
        shade: '#121f3a',
        back: '#223452',
        dome: '#3a6f9c',
        domeShade: '#0f2c3c',
      },
      ...{ roof: '#17253f', window: '#ffce70', isLit: true },
    },
  },
  maraghah: {
    ...{ seed: 33, wide: 1.25, isWalled: true },
    landmarks: [
      mark('dome', 0.1, 0.56, '#3f8f9c'),
      mark('round', -0.55, 0.92),
      mark('hall', 0.72, 0.6, '#8b7a72'),
      mark('dome', -0.95, 0.28, '#3f8f9c'),
    ],
    look: {
      ...{
        wall: '#e6c9ae',
        shade: '#a07d78',
        back: '#c9a896',
        dome: '#3f8f9c',
        domeShade: '#23566a',
      },
      ...{ roof: '#8b7a72', window: '#6a5060', isLit: false },
    },
  },
}
