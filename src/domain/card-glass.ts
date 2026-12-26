/** The glass of the lesson cards, from how clear the learner wants it (styles/card-glass.css). */
export interface CardGlass {
  /** How much of a plain sheet is in it, in hundredths. */
  solid: number
  /** How much of the glass is left, in hundredths. */
  keep: number
  /** How much it blurs what is behind it: 1 as it comes. */
  frost: number
}

const AS_IT_COMES = 50
/** Never quite gone: the cards are still to be seen. */
const LEAST_KEPT = 8
const LEAST_FROST = 0.06

/** @param clearness from 0, solid, to 100, nearly not there; at 50 the glass is as it comes. */
export function glassOf(clearness: number): CardGlass {
  const further = (clearness - AS_IT_COMES) / AS_IT_COMES
  if (further <= 0) return { solid: (1 - clearness / AS_IT_COMES) * 100, keep: 100, frost: 1 }
  return {
    solid: 0,
    keep: 100 - further * (100 - LEAST_KEPT),
    frost: 1 - further * (1 - LEAST_FROST),
  }
}
