/** The four lights of the valley behind the app, and which of them the clock asks for. */
import type { Distance } from './birds'
import type { FishColours } from './fish'
import type { Stop } from './paint'

export type HourId = 'dawn' | 'day' | 'dusk' | 'night'

type Slope = readonly [crest: string, foot: string]

export interface HourLook {
  sky: readonly Stop[]
  stars: number
  /** The sun or the moon: its place, its size, its colour and its light. */
  disc: { x: number; y: number; size: number; colour: string; light: string }
  clouds: { light: string; dark: string }
  far: Slope
  middle: Slope
  mist: string
  water: Slope
  /** The town, and its windows, which are lit when it grows dark. */
  town: string
  windows: string | null
  hill: Slope
  near: Slope
  trees: string
  /** For those who want them: far ones are nearly of the sky's colour. */
  birds: Readonly<Record<Distance, string>>
  fish: FishColours
  /** What drifts in the air. */
  motes: string
}

export const HOURS: Readonly<Record<HourId, HourLook>> = {
  dawn: {
    sky: [
      [0, '#5b7fae'],
      [0.22, '#93a9c8'],
      [0.4, '#e3bcb8'],
      [0.54, '#fbd9b0'],
      [0.64, '#fff0cf'],
    ],
    stars: 14,
    disc: { x: 0.2, y: 0.5, size: 0.042, colour: '#fffbe6', light: 'rgb(255 226 166 / 82%)' },
    clouds: { light: 'rgb(255 240 226 / 42%)', dark: 'rgb(186 138 152 / 26%)' },
    far: ['#a5a2c0', '#dcbfc4'],
    middle: ['#7c8fa6', '#c2b7b8'],
    mist: 'rgb(255 236 214 / 66%)',
    water: ['#fde3bd', '#8fb0b8'],
    town: '#8a7f92',
    windows: null,
    hill: ['#5f8a78', '#8fb29a'],
    near: ['#35695a', '#214a40'],
    trees: '#27554a',
    birds: { far: '#8f86a4', near: '#4f4a6a' },
    fish: { under: '#4d7482', leaping: '#c98a6c', ring: 'rgb(255 250 236)' },
    motes: 'rgb(255 244 214)',
  },
  day: {
    sky: [
      [0, '#3f8fc4'],
      [0.3, '#7dbbdc'],
      [0.52, '#c4e2ea'],
      [0.64, '#eef6ee'],
    ],
    stars: 0,
    disc: { x: 0.8, y: 0.14, size: 0.036, colour: '#fffef2', light: 'rgb(255 250 214 / 76%)' },
    clouds: { light: 'rgb(255 255 255 / 66%)', dark: 'rgb(140 176 200 / 28%)' },
    far: ['#7fa3bf', '#bcd6dc'],
    middle: ['#5c8d96', '#a9ccc6'],
    mist: 'rgb(240 250 246 / 56%)',
    water: ['#bfe3e6', '#3f8c9c'],
    town: '#e8dcc0',
    windows: null,
    hill: ['#5d9f74', '#93c498'],
    near: ['#2f7a5c', '#1b5242'],
    trees: '#22604a',
    birds: { far: '#4f8299', near: '#ffffff' },
    fish: { under: '#1f6678', leaping: '#f0b04e', ring: 'rgb(255 255 255)' },
    motes: 'rgb(255 255 240)',
  },
  dusk: {
    sky: [
      [0, '#2f2a5c'],
      [0.2, '#6d4078'],
      [0.38, '#c75d68'],
      [0.52, '#f59a58'],
      [0.62, '#ffd285'],
    ],
    stars: 70,
    disc: { x: 0.78, y: 0.52, size: 0.052, colour: '#fff0bf', light: 'rgb(255 178 92 / 84%)' },
    clouds: { light: 'rgb(255 190 140 / 46%)', dark: 'rgb(88 44 92 / 44%)' },
    far: ['#80528a', '#d98a80'],
    middle: ['#54406f', '#a8687a'],
    mist: 'rgb(255 176 120 / 42%)',
    water: ['#ffcf8c', '#6a4677'],
    town: '#3c2b50',
    windows: '#ffd27a',
    hill: ['#3f3a5c', '#6d4a63'],
    near: ['#26284a', '#15172e'],
    trees: '#1b1c38',
    birds: { far: '#6a3f6c', near: '#241a3c' },
    fish: { under: '#4a2f5e', leaping: '#2a1d42', ring: 'rgb(255 226 176)' },
    motes: 'rgb(255 214 140)',
  },
  night: {
    sky: [
      [0, '#060b1f'],
      [0.3, '#10224a'],
      [0.52, '#24456f'],
      [0.64, '#46708d'],
    ],
    stars: 460,
    disc: { x: 0.2, y: 0.18, size: 0.038, colour: '#fdf8e4', light: 'rgb(198 216 255 / 52%)' },
    clouds: { light: 'rgb(150 178 214 / 20%)', dark: 'rgb(8 16 40 / 46%)' },
    far: ['#2c4a72', '#4b7391'],
    middle: ['#1d3a5a', '#355f79'],
    mist: 'rgb(120 168 190 / 32%)',
    water: ['#86adc0', '#12304c'],
    town: '#0f2440',
    windows: '#ffce70',
    hill: ['#143a48', '#1f5058'],
    near: ['#0c2730', '#06151d'],
    trees: '#081d26',
    birds: { far: '#7fa1bf', near: '#bdd2e4' },
    fish: { under: '#1d4763', leaping: '#d3e4ef', ring: 'rgb(206 226 240)' },
    motes: 'rgb(255 220 140)',
  },
}

/** In dim light the glass over the valley must be whiter, for what is written on it. */
export const isDim = (hour: HourId): boolean => hour === 'dusk' || hour === 'night'

/** From this hour of the clock on, each. */
const BEGINS: readonly (readonly [number, HourId])[] = [
  [0, 'night'],
  [5, 'dawn'],
  [8, 'day'],
  [16.5, 'dusk'],
  [19, 'night'],
]

export function hourAt(date: Date): HourId {
  const now = date.getHours() + date.getMinutes() / 60
  return BEGINS.filter(([from]) => from <= now).at(-1)![1]
}
