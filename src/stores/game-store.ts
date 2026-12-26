/** The game being played: its state, whether it stands still, and the learner's best scores. */
import { defineStore } from 'pinia'
import type { GameId } from '../../shared/learning'
import { plain, useLearningStore } from './learning-store'
import { usePracticeStore } from './practice-store'
import { useProgressStore } from './progress-store'
import { useTextsStore } from './texts-store'
import { MAQAMAT } from '@/content/maqamat'
import { TEXTS_BY_LESSON } from '@/content/texts/texts-by-lesson'
import { WORDS_BY_LESSON } from '@/content/words/words-by-lesson'
import { seededRandom, type Random } from '@/domain/drills/random'
import { CHAIN, type Chain } from '@/domain/games/chain'
import { CITIES } from '@/domain/games/cities'
import { isOver, type GameBase, type GameRules, type GameSetup } from '@/domain/games/game'
import { JOURNEY, setOff, type Journey } from '@/domain/games/journey'
import { MEMORY, type Memory } from '@/domain/games/memory'
import { RACE, type Race } from '@/domain/games/race'
import { letGo, RAIN, type Rain } from '@/domain/games/rain'
import { rewardGame, rewardWaiting, rewardWords } from '@/domain/games/reward'
import { roadLines } from '@/domain/games/road-lines'
import {
  countWords,
  FEWEST_WORDS,
  lineSource,
  wordOrder,
  type WordSources,
} from '@/domain/games/words'
import { charactersOf, pressFor } from '@/domain/layouts/layouts'
import type { KeyPress } from '@/domain/layouts/types'
import { cityReached, paceOf, withScore } from '@/domain/learners/games'
import { wordsOf, wordsToType } from '@/domain/own-texts/text-to-type'
import { keysLearnedBy, topicOf, type LessonPart } from '@/domain/path/lessons'

type AnyGame = Rain | Chain | Memory | Race | Journey
/** Each game's rules, given only its own state. */
const RULES = {
  rain: RAIN,
  chain: CHAIN,
  memory: MEMORY,
  race: RACE,
  journey: JOURNEY,
} as unknown as Readonly<Record<GameId, GameRules<AnyGame & GameBase>>>

/** Enough for the longest game; then they come round again. */
const WORDS_READY = 600

/** The last lesson whose keys are learned: not the one whose keys are practised now. */
function lessonKnown(): number {
  const { current, lessonReached } = useProgressStore()
  return current?.kind === 'keys' ? current.lesson - 1 : lessonReached
}

function wordSources(random: () => number): WordSources {
  const known = lessonKnown()
  const { texts, canType } = useTextsStore()
  const lessons = Object.entries(WORDS_BY_LESSON)
    .filter(([lesson]) => Number(lesson) <= known && topicOf(Number(lesson)) !== 'tashkeel')
    .flatMap(([, words]) => words)
  return {
    lessons,
    own: texts.map(({ text }) => wordsToType(text, false, canType).join(' ').split(' ')),
    texts: Object.values(TEXTS_BY_LESSON).flatMap((all) => all.map(({ text }) => wordsOf(text))),
    learned: keysLearnedBy(known),
    weak: useProgressStore().weakKeys,
    random,
  }
}

/** On the road to a city, the maqāmah named after it. */
const roadFrom = (city: number) => {
  const texts = MAQAMAT[CITIES[city + 1]!.id] ?? []
  return roadLines(
    texts.map(({ text }) => text),
    keysLearnedBy(lessonKnown()),
  )
}

type Words = Pick<GameSetup, 'words' | 'line'>

/** Of a game chosen from the panel: everything learned, and the learner's own texts. */
function wordsForAll(random: Random): Words {
  const sources = wordSources(random)
  const words = wordOrder(sources, WORDS_READY)
  return { words, line: lineSource(sources, words) }
}

/** Of a lesson's reward: its new keys, with what was mastered before. */
function wordsOfReward({ lesson }: LessonPart, random: Random): Words {
  const texts = (TEXTS_BY_LESSON[lesson] ?? []).map(({ text }) => wordsOf(text))
  const words = rewardWords(lesson, { words: WORDS_BY_LESSON, texts }, WORDS_READY, random)
  const learned = keysLearnedBy(lesson)
  const line = lineSource({ lessons: [], own: [], texts, learned, weak: [], random }, words)
  return { words, line }
}

export const useGameStore = defineStore('game', {
  state: () => ({
    id: null as GameId | null,
    // replaced whole at every tick, so there is nothing inside it to watch
    game: null as Readonly<AnyGame> | null,
    /** The part whose lesson this game is the reward of; null for a game chosen from the panel. */
    reward: null as LessonPart | null,
    isPaused: false,
    /** The key just pressed by mistake, until the next press. */
    wrongCode: null as string | null,
    /** The best before this game; null when it is the first. */
    bestBefore: null as number | null,
  }),
  getters: {
    isOver: (state): boolean => state.game !== null && isOver(state.game),
    isResting: (state): boolean =>
      state.id === 'journey' && (state.game as Journey).phase === 'resting',
    /** The key to show: only on the journey, for a letter that hasn't been learned yet. */
    guide(state): KeyPress | null {
      if (state.id !== 'journey') return null
      const { line, typed } = state.game as Journey
      const next = line[typed]
      if (!next || next === ' ' || this.learned.includes(next)) return null
      return pressFor(useLearningStore().layout, next)
    },
    /** The journey's part of the way, for a scene that changes only with the game. */
    stage: (state): string => {
      if (state.id !== 'journey') return ''
      const { phase, city, lines } = state.game as Journey
      return `${phase} ${city} ${lines}`
    },
    bestOf(): (id: GameId) => number | null {
      const { data, learnerId } = useLearningStore()
      const scores = data.scores.filter((one) => one.learnerId === learnerId)
      return (id) => {
        const own = scores.filter(({ game }) => game === id).map(({ score }) => score)
        return own.length ? Math.max(...own) : null
      }
    },
    /** With the first letters only there are too few words to play with. */
    hasWords: (): boolean => countWords(wordSources(() => 0)) >= FEWEST_WORDS,
    /** The journey brings its own words. */
    canPlay(): (id: GameId) => boolean {
      return (id) => id === 'journey' || this.hasWords
    },
    learned: (state): string[] => keysLearnedBy(state.reward?.lesson ?? lessonKnown()),
    /** The part that finished a lesson whose reward hasn't been played yet. */
    rewardWaiting: (): LessonPart | null => {
      const { data, learnerId } = useLearningStore()
      return rewardWaiting(data.attempts, data.scores, learnerId, useProgressStore().terms)
    },
    /** After a reward, the next part of the path. */
    partAfter: (state): LessonPart | null => state.reward && useProgressStore().after(state.reward),
  },
  actions: {
    start(id: GameId, seed?: number) {
      this.reward = null
      this.begin(id, seed)
    },

    startReward(part: LessonPart, seed?: number) {
      usePracticeStore().leave()
      this.reward = part
      this.begin(rewardGame(part.lesson), seed)
    },

    /** The same game once more. */
    again() {
      if (this.id) this.begin(this.id)
    },

    begin(id: GameId, seed: number = Date.now()) {
      const { data, learnerId } = useLearningStore()
      const random = seededRandom(seed)
      const words = this.reward ? wordsOfReward(this.reward, random) : wordsForAll(random)
      const pace = paceOf(data.attempts, learnerId)
      this.id = id
      this.bestBefore = this.bestOf(id)
      this.isPaused = false
      this.wrongCode = null
      const from = cityReached(data.scores, learnerId)
      this.game = RULES[id].start({
        ...{ ...words, pace, random, from, road: roadFrom, tuning: useLearningStore().games[id] },
      })
    },

    /** Time passing, in milliseconds. */
    tick(ms: number) {
      if (this.isPaused) return
      this.change((rules, game) => rules.tick(game, ms))
    },

    /** Returns whether the key means anything here. */
    press(press: KeyPress): boolean {
      if (!this.game || this.isOver) return false
      if (press.code === 'Backspace') {
        if (this.id === 'rain' && !this.isPaused) this.game = letGo(this.game as Rain)
        return true
      }
      const typed = charactersOf(useLearningStore().layout, press)
      if (typed === null) return false
      if (this.isPaused) return true
      const { slips } = this.game
      this.change((rules, game) => [...typed].reduce(rules.press, game))
      this.wrongCode = this.game.slips > slips ? press.code : null
      return true
    },

    change(work: (rules: GameRules<AnyGame & GameBase>, game: AnyGame) => AnyGame) {
      if (!this.id || !this.game || this.isOver) return
      const { score } = this.game
      // what is chosen in the panel while a game stands still holds from the next word on
      const tuning = useLearningStore().games[this.id]
      const isSame = this.game.setup.tuning === tuning
      const game = isSame ? this.game : { ...this.game, setup: { ...this.game.setup, tuning } }
      this.game = work(RULES[this.id], game as AnyGame)
      // every city is kept when it is reached: the journey goes on from there another day
      const isToKeep = this.id === 'journey' ? this.game.score > score : this.isOver
      if (isToKeep) void this.record()
    },

    async record(now = new Date()) {
      const learning = useLearningStore()
      if (!this.id || !this.game || learning.learnerId === null) return
      const { score } = this.game
      const { learnerId } = learning
      const played = { learnerId, game: this.id, score, at: now.toISOString() }
      learning.data = withScore(learning.data, played)
      await learning.save((to) => to.saveScore(plain(played)))
    },

    /** On from the city to the road. */
    setOff() {
      if (this.id === 'journey') this.game = setOff(this.game as Journey)
    },

    pause() {
      if (this.game && !this.isOver) this.isPaused = true
    },
    resume() {
      this.isPaused = false
    },
    /** At its end: on to the next part after a reward, or the same game again. */
    goOn() {
      const next = this.partAfter
      if (!next) return this.again()
      this.leave()
      usePracticeStore().start(next)
    },
    leave() {
      this.id = null
      this.reward = null
      this.game = null
      this.isPaused = false
    },
  },
})
