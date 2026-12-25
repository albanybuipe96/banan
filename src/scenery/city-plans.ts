/**
 * What each city of the journey looks like, in a few strokes: not as in a photograph, but so that no two
 * are alike. Al-Madīnah and Makkah are shown by their houses, minarets, palms and mountains only.
 */
import type { CityId } from '@/domain/games/cities'

export interface Landmark {
  kind: 'dome' | 'round' | 'square' | 'stepped' | 'hall'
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
  madinah: {
    ...{ seed: 4, wide: 1.15, isWalled: true },
    landmarks: [
      mark('hall', 0.05, 1.05, '#7d6a4c'),
      mark('round', -0.5, 0.86),
      mark('round', 0.62, 0.86),
    ],
    look: {
      ...{
        wall: '#e9d3b4',
        shade: '#a98a78',
        back: '#c9ab96',
        dome: '#d9c3a2',
        domeShade: '#94786a',
      },
      ...{ roof: '#7d6a4c', window: '#6b4f48', isLit: false },
    },
  },
  makkah: {
    ...{ seed: 9, wide: 1.25, isWalled: false },
    landmarks: [
      mark('round', -0.62, 0.9),
      mark('round', -0.18, 1),
      mark('round', 0.3, 1),
      mark('round', 0.75, 0.9),
    ],
    look: {
      ...{
        wall: '#8d5a5c',
        shade: '#4d2f48',
        back: '#6b4152',
        dome: '#a46860',
        domeShade: '#4d2f48',
      },
      ...{ roof: '#5d394a', ...DUSK },
    },
  },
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
  kufah: {
    ...{ seed: 21, wide: 1.15, isWalled: true },
    landmarks: [mark('hall', -0.1, 1.2, '#4a2c46'), mark('square', 0.68, 0.92)],
    look: {
      ...{
        wall: '#7d4a56',
        shade: '#3b2140',
        back: '#5d3549',
        dome: '#8d5a5c',
        domeShade: '#3b2140',
      },
      ...{ roof: '#4a2c46', ...DUSK },
    },
  },
  baghdad: {
    ...{ seed: 27, wide: 1.5, isWalled: true },
    // the round city by night: its high gate, and blue domes among the houses
    landmarks: [
      mark('hall', 0.3, 0.9, '#1b2c4a'),
      mark('dome', -0.42, 0.36),
      mark('dome', 0.98, 0.24),
      mark('square', -0.9, 0.78),
      mark('round', 0.02, 0.98),
    ],
    look: {
      ...{
        wall: '#2f4566',
        shade: '#101d38',
        back: '#1f3150',
        dome: '#3a6f9c',
        domeShade: '#0f2c3c',
      },
      ...{ roof: '#16243f', window: '#ffce70', isLit: true },
    },
  },
  dimashq: {
    ...{ seed: 33, wide: 1.3, isWalled: true },
    landmarks: [
      mark('hall', 0, 1.35, '#7c8b9c'),
      mark('dome', 0, 0.46, '#8fa0b0'),
      mark('square', -0.74, 0.95),
      mark('square', 0.76, 0.95),
    ],
    look: {
      ...{
        wall: '#efdcc2',
        shade: '#ab9290',
        back: '#cdb8ae',
        dome: '#8fa0b0',
        domeShade: '#56677c',
      },
      ...{ roof: '#7c8b9c', window: '#6a5560', isLit: false },
    },
  },
  quds: {
    ...{ seed: 40, wide: 1.25, isWalled: true },
    landmarks: [
      mark('dome', -0.2, 0.6, '#eebc4a'),
      mark('dome', 0.6, 0.34, '#8c9298'),
      mark('hall', 0.6, 0.6, '#a08d6c'),
      mark('square', -0.86, 0.8),
    ],
    look: {
      ...{
        wall: '#f1e4c6',
        shade: '#b8a27c',
        back: '#d8c6a2',
        dome: '#eebc4a',
        domeShade: '#a8741f',
      },
      ...{ roof: '#a08d6c', window: '#7b6749', isLit: false },
    },
  },
  fustat: {
    ...{ seed: 46, wide: 1.4, isWalled: false },
    landmarks: [
      mark('hall', 0.2, 0.95, '#4b3150'),
      mark('square', -0.42, 0.88),
      mark('round', 0.84, 0.86),
      mark('dome', -0.92, 0.3),
    ],
    look: {
      ...{
        wall: '#96625a',
        shade: '#452c4c',
        back: '#704855',
        dome: '#b57a62',
        domeShade: '#54304c',
      },
      ...{ roof: '#4b3150', ...DUSK },
    },
  },
  qayrawan: {
    ...{ seed: 52, wide: 1.2, isWalled: true },
    landmarks: [
      mark('hall', 0.35, 1, '#b98f5c'),
      mark('stepped', -0.32, 1.05),
      mark('dome', 0.8, 0.3, '#f6eedb'),
    ],
    look: {
      ...{
        wall: '#f4e6c8',
        shade: '#c09c68',
        back: '#e0cca4',
        dome: '#f6eedb',
        domeShade: '#bda57a',
      },
      ...{ roof: '#b98f5c', window: '#8a6a43', isLit: false },
    },
  },
  qurtubah: {
    ...{ seed: 58, wide: 1.4, isWalled: true },
    landmarks: [
      mark('hall', -0.42, 0.8, '#8c3f3c'),
      mark('hall', 0.4, 0.8, '#9c4a40'),
      mark('square', 0.02, 1.12),
      mark('dome', -1, 0.28, '#9c4a40'),
    ],
    look: {
      ...{
        wall: '#a87064',
        shade: '#51324c',
        back: '#7d505a',
        dome: '#9c4a40',
        domeShade: '#4e2740',
      },
      ...{ roof: '#8c3f3c', ...DUSK },
    },
  },
}
