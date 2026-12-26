/** Rain: words fall, and each is typed before it lands. The first letter chooses the word. */
import {
  gapOr,
  harder,
  isNext,
  isOver,
  newGame,
  speedOf,
  tuningOf,
  type GameBase,
  type GameRules,
  type GameSetup,
} from './game'

export interface Drop {
  id: number
  word: string
  typed: number
  /** Its column, from the right. */
  lane: number
  /** From 0, at the top, to 1, landed. */
  height: number
  /** Milliseconds from top to bottom. */
  fall: number
}

export interface Rain extends GameBase {
  drops: Drop[]
  /** The word being typed. */
  target: number | null
  /** How many have fallen, and the milliseconds until the next. */
  fallen: number
  nextIn: number
}

export const LANES = 6
const SLOWEST_FALL = 16_000
const FASTEST_FALL = 6_000
/** Never an empty sky for longer than this. */
const LONGEST_WAIT = 700
/** How far ahead to look for a word that begins with another letter than those in the air. */
const LOOK_AHEAD = 8

const isTuned = (setup: GameSetup) => tuningOf(setup).words !== null || tuningOf(setup).gap !== null

/**
 * How many words may be in the air. With a time chosen between them they are kept to one a lane: a short
 * one would have them fall over each other.
 */
const mostTogether = (setup: GameSetup) =>
  tuningOf(setup).words ?? (tuningOf(setup).gap === null ? Infinity : LANES)

/** Milliseconds from top to bottom. */
function fallFor({ setup, score }: Rain): number {
  const own = SLOWEST_FALL / 1.012 ** score
  // where the words no longer come quicker and quicker, their fall alone brings the end
  return (isTuned(setup) ? own : Math.max(own, FASTEST_FALL)) / speedOf(setup)
}

/** Milliseconds from one word to the next: as they are typed, or often enough for as many as were chosen. */
function gapAfter({ setup, score }: Rain, word: string, fall: number): number {
  const asTyped = ((word.length + 1) / harder(setup, 0.55, 1.015, score)) * 1000
  const { words } = tuningOf(setup)
  return gapOr(setup, words === null ? asTyped : Math.min(asTyped, fall / words))
}

function fallOne(game: Rain): Rain {
  const { setup, drops, fallen } = game
  const firsts = new Set(drops.map(({ word, typed }) => (typed ? '' : word[0])))
  const ahead = Array.from(
    { length: LOOK_AHEAD },
    (_, index) => setup.words[(fallen + index) % setup.words.length]!,
  )
  const word = ahead.find((one) => !firsts.has(one[0])) ?? ahead[0]!
  const taken = new Set(drops.slice(-(LANES - 1)).map(({ lane }) => lane))
  const free = Array.from({ length: LANES }, (_, lane) => lane).filter((lane) => !taken.has(lane))
  const lane = free[Math.floor(setup.random() * free.length)]!
  const fall = fallFor(game)
  // the word found ahead changes places with the one that was due, which comes later
  const words = [...setup.words]
  const [due, found] = [fallen % words.length, (fallen + ahead.indexOf(word)) % words.length]
  ;[words[due], words[found]] = [words[found]!, words[due]!]
  return {
    ...game,
    setup: { ...setup, words },
    drops: [...drops, { id: fallen, word, typed: 0, lane, height: 0, fall }],
    fallen: fallen + 1,
    nextIn: gapAfter(game, word, fall),
  }
}

/**
 * What is left of the wait for the next word. Where both the words and the time were chosen, the time is
 * kept whole: it begins when there is room for a word.
 */
function waitOf({ setup, nextIn }: Rain, ms: number, inAir: number, hasRoom: boolean): number {
  const { words, gap } = tuningOf(setup)
  if (gap !== null) return hasRoom || words === null ? nextIn - ms : nextIn
  return Math.min(nextIn - ms, inAir ? Infinity : LONGEST_WAIT)
}

function tick(game: Rain, ms: number): Rain {
  const moved = game.drops.map((drop) => ({ ...drop, height: drop.height + ms / drop.fall }))
  const drops = moved.filter(({ height }) => height < 1)
  const lives = Math.max(game.lives - (moved.length - drops.length), 0)
  const target = drops.some(({ id }) => id === game.target) ? game.target : null
  const hasRoom = drops.length < mostTogether(game.setup)
  const after = { ...game, drops, lives, target, nextIn: waitOf(game, ms, drops.length, hasRoom) }
  return after.nextIn <= 0 && hasRoom && !isOver(after) ? fallOne(after) : after
}

function press(game: Rain, character: string): Rain {
  const lowest = [...game.drops].sort((a, b) => b.height - a.height)
  const drop =
    game.target === null
      ? lowest.find(({ word }) => isNext(word, 0, character))
      : game.drops.find(({ id }) => id === game.target)
  if (!drop || !isNext(drop.word, drop.typed, character)) return { ...game, slips: game.slips + 1 }
  const typed = drop.typed + 1
  if (typed === drop.word.length) {
    const drops = game.drops.filter(({ id }) => id !== drop.id)
    return { ...game, drops, target: null, score: game.score + 1 }
  }
  const drops = game.drops.map((one) => (one.id === drop.id ? { ...one, typed } : one))
  return { ...game, drops, target: drop.id }
}

/** Backspace: the word is let go, to choose another. */
export const letGo = (game: Rain): Rain => ({
  ...game,
  target: null,
  drops: game.drops.map((drop) => (drop.id === game.target ? { ...drop, typed: 0 } : drop)),
})

export const RAIN: GameRules<Rain> = {
  start: (setup) => ({ ...newGame(setup), drops: [], target: null, fallen: 0, nextIn: 0 }),
  tick,
  press,
}
