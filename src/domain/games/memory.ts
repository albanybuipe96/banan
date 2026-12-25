/** From memory: a line is seen for a moment, then typed without it. It grows as it goes well. */
import { isNext, isOver, newGame, type GameBase, type GameRules } from './game'

export type MemoryPhase = 'seen' | 'typed' | 'missed'

export interface Memory extends GameBase {
  phase: MemoryPhase
  line: string
  typed: number
  /** Wrong keys in this line. */
  wrong: number
  /** Milliseconds until the line hides, or until the next after a missed one. */
  left: number
  time: number
  /** Lines remembered. */
  remembered: number
}

const FIRST_WORDS = 2
const MOST_WORDS = 14
/** A longer line every so many. */
const LINES_A_LENGTH = 2
/** One wrong key may be a slip of the finger; the next is a line not remembered. */
const FORGIVEN = 1
const MISSED_SHOWN = 2600

const wordsIn = (line: string) => line.split(' ').length

function nextLine(game: Memory): Memory {
  const words = FIRST_WORDS + Math.floor(game.remembered / LINES_A_LENGTH)
  const line = game.setup.line(Math.min(words, MOST_WORDS))
  // to read it once or twice; a little less each time
  const time = (1200 + line.length * 95) * Math.max(0.98 ** game.remembered, 0.6)
  return { ...game, phase: 'seen', line, typed: 0, wrong: 0, time, left: time }
}

function press(game: Memory, character: string): Memory {
  if (game.phase === 'missed') return game
  // who is ready needn't wait: the first key hides the line
  const typing: Memory = { ...game, phase: 'typed' }
  if (!isNext(game.line, game.typed, character)) {
    const after = { ...typing, wrong: game.wrong + 1, slips: game.slips + 1 }
    if (after.wrong <= FORGIVEN) return after
    return { ...after, phase: 'missed', lives: game.lives - 1, left: MISSED_SHOWN }
  }
  const typed = game.typed + 1
  if (typed < game.line.length) return { ...typing, typed }
  return nextLine({
    ...typing,
    remembered: game.remembered + 1,
    score: game.score + wordsIn(game.line),
  })
}

export const MEMORY: GameRules<Memory> = {
  start: (setup) =>
    nextLine({
      ...newGame(setup),
      ...{ phase: 'seen', line: '', typed: 0, wrong: 0, left: 0, time: 0, remembered: 0 },
    }),
  tick(game, ms) {
    if (game.phase === 'typed' || isOver(game)) return game
    const left = game.left - ms
    if (left > 0) return { ...game, left }
    return game.phase === 'seen' ? { ...game, phase: 'typed', left: 0 } : nextLine(game)
  },
  press,
}
