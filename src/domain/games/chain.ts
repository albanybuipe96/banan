/** The chain: every word typed without a slip, and in time, is a link; a slip breaks it. */
import {
  gapOr,
  harder,
  isNext,
  isOver,
  newGame,
  tuningOf,
  type GameBase,
  type GameRules,
} from './game'

export interface Chain extends GameBase {
  /** The place of the word in `setup.words`. */
  index: number
  typed: number
  /** The chain as it is; the longest so far is the score. */
  links: number
  /** All the links made: what the pace grows by, so that a break is no way to an easier game. */
  made: number
  /** The word's time and what is left of it, in milliseconds. It runs from the first key on. */
  time: number
  left: number
  /** Milliseconds of rest before the word's time begins to run. */
  rest: number
  hasBegun: boolean
}

export const wordOf = ({ setup, index }: Chain): string => setup.words[index % setup.words.length]!
const WORDS_SHOWN = 2
/** The words to come that are shown with this one. */
export const wordsAhead = (chain: Chain): string[] =>
  Array.from({ length: (tuningOf(chain.setup).words ?? WORDS_SHOWN) - 1 }, (_, ahead) =>
    wordOf({ ...chain, index: chain.index + 1 + ahead }),
  )

/** Time to see the word, counted as characters. */
const TO_READ = 3

function withWord(chain: Chain): Chain {
  const pace = harder(chain.setup, 0.5, 1.02, chain.made)
  const time = ((wordOf(chain).length + TO_READ) / pace) * 1000
  return { ...chain, typed: 0, time, left: time, rest: gapOr(chain.setup, 0) }
}

const broken = (chain: Chain): Chain =>
  withWord({ ...chain, links: 0, index: chain.index + 1, lives: chain.lives - 1 })

function press(chain: Chain, character: string): Chain {
  const begun = { ...chain, hasBegun: true, rest: 0 }
  if (!isNext(wordOf(chain), chain.typed, character)) {
    return broken({ ...begun, slips: chain.slips + 1 })
  }
  const typed = chain.typed + 1
  if (typed < wordOf(chain).length) return { ...begun, typed }
  const links = chain.links + 1
  const score = Math.max(chain.score, links)
  return withWord({ ...begun, links, score, made: chain.made + 1, index: chain.index + 1 })
}

export const CHAIN: GameRules<Chain> = {
  start: (setup) =>
    withWord({
      ...newGame(setup),
      ...{ index: 0, typed: 0, links: 0, made: 0, time: 0, left: 0, rest: 0 },
      hasBegun: false,
    }),
  tick(chain, ms) {
    if (!chain.hasBegun || isOver(chain)) return chain
    if (chain.rest > 0) return { ...chain, rest: chain.rest - ms }
    const left = chain.left - ms
    return left > 0 ? { ...chain, left } : broken(chain)
  },
  press,
}
