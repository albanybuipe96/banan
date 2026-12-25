/**
 * The cities of the journey, in the order of al-Ḥarīrī's maqāmāt named after them, beginning from his own
 * city. More are added at the end, as the book goes on: a saved score is a place in this list.
 */
export type CityId = 'basrah' | 'sanaa' | 'hulwan' | 'dimyat' | 'kufah' | 'maraghah'

export interface City {
  id: CityId
  /** Degrees east and north. */
  east: number
  north: number
  /** Where its name stands on the map, from its own place, so that neighbours' names don't meet. */
  name: readonly [across: number, down: number]
}

export const CITIES: readonly City[] = [
  { id: 'basrah', east: 47.8, north: 30.5, name: [24, 40] },
  { id: 'sanaa', east: 44.2, north: 15.4, name: [0, -24] },
  { id: 'hulwan', east: 45.9, north: 34.5, name: [56, 4] },
  { id: 'dimyat', east: 31.8, north: 31.4, name: [4, -22] },
  { id: 'kufah', east: 44.4, north: 32, name: [-58, 12] },
  { id: 'maraghah', east: 46.2, north: 37.4, name: [0, -22] },
]

export const LAST_CITY = CITIES.length - 1
