/** From memory: a line is seen for a moment, then typed without it. It grows as it goes well. */
import {
  gapOr,
  isNext,
  isOver,
  newGame,
  speedOf,
  tuningOf,
  type GameBase,
  type GameRules,
} from './game'

export type MemoryPhase = 'seen' | 'typed' | 'missed' | 'done'

export interface Memory extends GameBase {
  phase: MemoryPhase
  line: string
  typed: number
  /** Wrong keys in this line. */
  wrong: number
  /** Milliseconds until the line hides, or until the next one comes. */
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
  const { setup, remembered } = game
  const { words: chosen } = tuningOf(setup)
  const longer = Math.min(FIRST_WORDS + Math.floor(remembered / LINES_A_LENGTH), MOST_WORDS)
  const line = setup.line(chosen ?? longer)
  // to read it once or twice; a little less each time, and with lines of one length less and less
  const share = Math.max(0.98 ** remembered, chosen === null ? 0.6 : 0)
  const time = ((1200 + line.length * 95) * share) / speedOf(setup)
  return { ...game, phase: 'seen', line, typed: 0, wrong: 0, time, left: time }
}

function press(game: Memory, character: string): Memory {
  if (game.phase === 'missed' || game.phase === 'done') return game
  // who is ready needn't wait: the first key hides the line
  const typing: Memory = { ...game, phase: 'typed' }
  if (!isNext(game.line, game.typed, character)) {
    const after = { ...typing, wrong: game.wrong + 1, slips: game.slips + 1 }
    if (after.wrong <= FORGIVEN) return after
    return {
      ...after,
      phase: 'missed',
      lives: game.lives - 1,
      left: Math.max(MISSED_SHOWN, gapOr(game.setup, 0)),
    }
  }
  const typed = game.typed + 1
  if (typed < game.line.length) return { ...typing, typed }
  const score = game.score + wordsIn(game.line)
  const done: Memory = { ...typing, typed, score, remembered: game.remembered + 1 }
  const rest = gapOr(game.setup, 0)
  return rest > 0 ? { ...done, phase: 'done', time: rest, left: rest } : nextLine(done)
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
