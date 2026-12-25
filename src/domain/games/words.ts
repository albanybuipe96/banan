/**
 * The words of the games: from the lessons and from the learner's own texts, only with letters
 * already learned. None comes again until all have come.
 */
import { shuffle, type Random } from '../drills/random'

export interface WordSources {
  /** Words and phrases of the lessons. */
  lessons: readonly string[]
  /** The words of each text, the learner's own and the app's, in their order. */
  own: readonly (readonly string[])[]
  texts: readonly (readonly string[])[]
  learned: readonly string[]
  /** The letters often missed: words with them come more. */
  weak: readonly string[]
  random: Random
}

const SHORTEST = 2
const LONGEST = 10
/** Fewer than these would come round too soon. */
export const FEWEST_WORDS = 10

/** Without the signs around it; empty when signs or digits are in the middle of it. */
function bare(word: string): string {
  const inside = word.replace(/^[^\p{L}ـ]+|[^\p{L}ـ]+$/gu, '')
  return /^[\p{L}ـ]*$/u.test(inside) ? inside : ''
}

const isKnownWith = (learned: ReadonlySet<string>) => (word: string) =>
  word !== '' && [...word].every((letter) => learned.has(letter))

const isOfSize = (word: string) => word.length >= SHORTEST && word.length <= LONGEST

function bagsOf({ lessons, own, learned }: WordSources): [string[], string[]] {
  const isKnown = isKnownWith(new Set(learned))
  const pick = (words: readonly string[]) =>
    new Set(
      words
        .flatMap((one) => one.split(' '))
        .map(bare)
        .filter((one) => isKnown(one) && isOfSize(one)),
    )
  const ofLessons = pick(lessons)
  return [[...ofLessons], [...pick(own.flat())].filter((word) => !ofLessons.has(word))]
}

export const countWords = (sources: WordSources): number => bagsOf(sources).flat().length

/** Short words first: the longest allowed grows by a letter every so many. */
const WORDS_A_LENGTH = 10
const FIRST_LENGTH = 4
/** How often to look for a word with a weak letter. */
const WEAK_SHARE = 0.4

/** The order the words come in: half from the learner's own texts, while there are any. */
export function wordOrder(sources: WordSources, count: number): string[] {
  const { weak, random } = sources
  const all = bagsOf(sources)
  const left: [string[], string[]] = [shuffle(all[0], random), shuffle(all[1], random)]
  const order: string[] = []
  while (order.length < count && (all[0].length || all[1].length)) {
    if (!left[0].length && !left[1].length) {
      left[0] = shuffle(all[0], random)
      left[1] = shuffle(all[1], random)
    }
    const isOwn = left[1].length > 0 && (!left[0].length || random() < 0.5)
    const bag = left[isOwn ? 1 : 0]
    const longest = FIRST_LENGTH + Math.floor(order.length / WORDS_A_LENGTH)
    const fits = (word: string) => word.length <= longest && word !== order.at(-1)
    const isWanted = (word: string) => fits(word) && weak.some((letter) => word.includes(letter))
    const wanted = random() < WEAK_SHARE ? bag.findIndex(isWanted) : -1
    const index = wanted >= 0 ? wanted : bag.findIndex(fits)
    order.push(...bag.splice(Math.max(index, 0), 1))
  }
  return order
}

const TRIES = 40

/** Gives stretches of real text, each once; where there are none, words in a row. */
export function lineSource(
  sources: WordSources,
  words: readonly string[],
): (count: number) => string {
  const { own, texts, learned, random } = sources
  const isKnown = isKnownWith(new Set(learned))
  const clean = (all: readonly (readonly string[])[]) =>
    all.map((text) => text.map((word) => (isKnown(bare(word)) ? bare(word) : '')))
  const groups = [clean(own), clean(texts)].filter((group) => group.length)
  const used = new Set<string>()
  let next = 0
  return (count) => {
    for (let attempt = 0; attempt < TRIES && groups.length; attempt++) {
      const group = groups[Math.floor(random() * groups.length)]!
      const text = group[Math.floor(random() * group.length)]!
      const start = Math.floor(random() * Math.max(text.length - count + 1, 1))
      const stretch = text.slice(start, start + count)
      const line = stretch.join(' ')
      if (stretch.length < count || stretch.includes('') || used.has(line)) continue
      used.add(line)
      return line
    }
    const row = Array.from({ length: count }, (_, i) => words[(next + i) % words.length]!)
    next += count
    return row.join(' ')
  }
}
