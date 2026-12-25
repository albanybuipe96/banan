/** The cities of the journey, in the order they are reached: from al-Madīnah east, then west to Qurṭubah. */
export type CityId =
  | 'madinah'
  | 'makkah'
  | 'basrah'
  | 'kufah'
  | 'baghdad'
  | 'dimashq'
  | 'quds'
  | 'fustat'
  | 'qayrawan'
  | 'qurtubah'

export interface City {
  id: CityId
  /** Degrees east and north. */
  east: number
  north: number
  /** Where its name stands on the map, from its own place, so that neighbours' names don't meet. */
  name: readonly [across: number, down: number]
}

export const CITIES: readonly City[] = [
  { id: 'madinah', east: 39.6, north: 24.5, name: [-44, 2] },
  { id: 'makkah', east: 39.8, north: 21.4, name: [-38, 14] },
  { id: 'basrah', east: 47.8, north: 30.5, name: [14, 29] },
  { id: 'kufah', east: 44.4, north: 32, name: [-38, 21] },
  { id: 'baghdad', east: 44.4, north: 33.3, name: [14, -15] },
  { id: 'dimashq', east: 36.3, north: 33.5, name: [-10, -15] },
  { id: 'quds', east: 35.2, north: 31.8, name: [-41, -1] },
  { id: 'fustat', east: 31.2, north: 30, name: [-36, 24] },
  { id: 'qayrawan', east: 10.1, north: 35.7, name: [6, 28] },
  { id: 'qurtubah', east: -4.8, north: 37.9, name: [0, -15] },
]

export const LAST_CITY = CITIES.length - 1
