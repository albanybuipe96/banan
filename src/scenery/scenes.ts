/** The scene of each game. */
import type { GameId } from '../../shared/learning'
import { Desert } from './desert'
import { Gorge } from './gorge'
import { Library } from './library'
import { Road } from './road'
import type { Scene } from './scene'
import { Storm } from './storm'

/** Each is given only its own game's state. */
export const SCENES: Readonly<Record<GameId, () => Scene>> = {
  rain: () => new Storm() as unknown as Scene,
  chain: () => new Gorge() as unknown as Scene,
  memory: () => new Library() as unknown as Scene,
  race: () => new Desert() as unknown as Scene,
  journey: () => new Road() as unknown as Scene,
}
