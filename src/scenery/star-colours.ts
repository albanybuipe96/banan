/** The stars behind the app in the colours of each theme. */
import type { ThemeId } from '../../shared/learning'
import type { Stop } from './paint'

export type Glass = 'leaf' | 'deep' | 'gold'

export interface StarLook {
  sky: readonly Stop[]
  /** Colours moving in the mist behind them. */
  mist: readonly [string, string, string]
  glass: Readonly<Record<Glass, readonly [pale: string, full: string]>>
  /** The lead between the pieces of glass. */
  line: string
  light: string
  spark: string
  wave: string
}

const LIGHT = { line: '#fff', light: 'rgb(255 250 226 / 62%)', spark: '#fffdf2', wave: '#e2ab3d' }
const GOLD = ['#fbe6ae', '#c9973c'] as const

export const STAR_LOOKS: Readonly<Record<ThemeId, StarLook>> = {
  green: {
    ...LIGHT,
    sky: [
      [0, '#dcebe2'],
      [0.55, '#e9f0ea'],
      [1, '#cfe3d8'],
    ],
    mist: ['rgb(112 186 158 / 52%)', 'rgb(246 214 140 / 54%)', 'rgb(74 150 124 / 40%)'],
    glass: { leaf: ['#a4d3bd', '#3f9476'], deep: ['#6fb39a', '#155a47'], gold: GOLD },
  },
  lapis: {
    ...LIGHT,
    sky: [
      [0, '#dbe4f2'],
      [0.55, '#e8edf5'],
      [1, '#c9d6ea'],
    ],
    mist: ['rgb(110 150 214 / 48%)', 'rgb(246 214 140 / 52%)', 'rgb(64 104 178 / 38%)'],
    glass: { leaf: ['#a9c3ea', '#3c6fbd'], deep: ['#6f93d0', '#173f86'], gold: GOLD },
  },
  wine: {
    ...LIGHT,
    sky: [
      [0, '#f2e2de'],
      [0.55, '#f6ede9'],
      [1, '#e8d0cc'],
    ],
    mist: ['rgb(214 130 130 / 42%)', 'rgb(246 208 136 / 54%)', 'rgb(160 70 88 / 32%)'],
    glass: { leaf: ['#e6b3ae', '#b05260'], deep: ['#c77f86', '#6d2338'], gold: GOLD },
  },
  night: {
    sky: [
      [0, '#081314'],
      [0.55, '#0f2325'],
      [1, '#0a191b'],
    ],
    mist: ['rgb(30 104 90 / 58%)', 'rgb(150 104 34 / 38%)', 'rgb(18 74 84 / 60%)'],
    glass: {
      leaf: ['#3f9c81', '#134a40'],
      deep: ['#24695c', '#082c29'],
      gold: ['#e0b65c', '#6b4a16'],
    },
    line: '#bfe6d6',
    light: 'rgb(120 210 180 / 22%)',
    spark: '#ffe9b4',
    wave: '#f2c25c',
  },
}
