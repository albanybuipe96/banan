/**
 * Checks what was read back from storage. A browser's copy can be old, edited or damaged; what
 * makes sense is kept, and the rest is left out rather than stopping the app.
 */
import {
  BACKGROUNDS,
  CHOICES,
  DEFAULT_BACKGROUND,
  DEFAULT_CHOICES,
  DEFAULT_FONTS,
  DEFAULT_KEYBOARD_LOOK,
  DEFAULT_SOUNDS,
  nothingSaved,
  type Attempt,
  type Fonts,
  type GameScore,
  type KeyboardLook,
  type KeyDay,
  type Learner,
  type LearningData,
  type OwnText,
  type Sounds,
} from '../../../shared/learning'

import { isFont } from '../fonts'
import { GAMES, type GameId } from '../games/game'
import { isLayout } from '../layouts/layouts'
import {
  AS_IT_COMES,
  DEFAULT_GAMES,
  GAPS,
  SPEEDS,
  WORDS_TOGETHER,
  type GamesTuning,
  type GameTuning,
} from '../../../shared/game-tuning'
import { LAST_LESSON } from '../path/lessons'
import { isKeySound } from '../sounds/key-sounds'

type Fields = Record<string, unknown>

const isText = (value: unknown): value is string => typeof value === 'string' && value !== ''
const isCount = (value: unknown): value is number => Number.isFinite(value) && Number(value) >= 0
const isShare = (value: unknown): value is number => isCount(value) && value <= 100
const isFields = (value: unknown): value is Fields => typeof value === 'object' && value !== null

const isLearner = (value: Fields): boolean =>
  isText(value.id) && isText(value.name) && isText(value.createdAt) && isLayout(value.layout)

/** Learners from before the choice was there get the keyboard as it comes. */
function withKeyboard(learner: Learner): Learner {
  const { hands, faintness, latin }: Partial<KeyboardLook> = learner.keyboard ?? {}
  return {
    ...learner,
    keyboard: {
      hands: typeof hands === 'boolean' ? hands : DEFAULT_KEYBOARD_LOOK.hands,
      faintness: isShare(faintness) ? faintness : DEFAULT_KEYBOARD_LOOK.faintness,
      latin: typeof latin === 'boolean' ? latin : DEFAULT_KEYBOARD_LOOK.latin,
    },
  }
}

/** The same for the fonts, and for a font this version doesn't have. */
function withFonts(learner: Learner): Learner {
  const { texts, interface: ofInterface }: Partial<Fonts> = learner.fonts ?? {}
  return {
    ...learner,
    fonts: {
      texts: isFont(texts) ? texts : DEFAULT_FONTS.texts,
      interface: isFont(ofInterface) ? ofInterface : DEFAULT_FONTS.interface,
    },
  }
}

function withSounds(learner: Learner): Learner {
  const { keys, keysVolume, music, musicVolume }: Partial<Sounds> = learner.sounds ?? {}
  return {
    ...learner,
    sounds: {
      keys: isKeySound(keys) ? keys : DEFAULT_SOUNDS.keys,
      keysVolume: isShare(keysVolume) ? keysVolume : DEFAULT_SOUNDS.keysVolume,
      music: typeof music === 'boolean' ? music : DEFAULT_SOUNDS.music,
      musicVolume: isShare(musicVolume) ? musicVolume : DEFAULT_SOUNDS.musicVolume,
    },
  }
}

function withStart(learner: Learner): Learner {
  const { startsAt }: { startsAt?: unknown } = learner
  const isLesson = Number.isInteger(startsAt) && Number(startsAt) >= 1
  return { ...learner, startsAt: isLesson ? Math.min(Number(startsAt), LAST_LESSON + 1) : 1 }
}

const withBackground = (learner: Learner): Learner => ({
  ...learner,
  background: BACKGROUNDS.includes(learner.background) ? learner.background : DEFAULT_BACKGROUND,
})

/** Each choice that this version knows; the usual one for the others. */
function withChoices(learner: Learner): Learner {
  const saved: Partial<Record<string, unknown>> = { ...learner.choices }
  const known = Object.entries(CHOICES).filter(([name, all]) =>
    (all as readonly unknown[]).includes(saved[name]),
  )
  const choices = Object.fromEntries(known.map(([name]) => [name, saved[name]]))
  return { ...learner, choices: { ...DEFAULT_CHOICES, ...choices } }
}

function readTuning(id: GameId, value: unknown): GameTuning {
  if (!isFields(value)) return AS_IT_COMES
  const { speed, words, gap } = value as Partial<GameTuning>
  const isSpeed = isCount(speed) && speed >= SPEEDS.slowest && speed <= SPEEDS.fastest
  return {
    speed: isSpeed ? speed : AS_IT_COMES.speed,
    words: WORDS_TOGETHER[id]?.find((one) => one === words) ?? null,
    gap: (WORDS_TOGETHER[id] && GAPS.find((one) => one === gap)) ?? null,
  }
}

function withGames(learner: Learner): Learner {
  const saved: Partial<GamesTuning> = learner.games ?? {}
  const ids = Object.keys(DEFAULT_GAMES) as GameId[]
  const games = Object.fromEntries(ids.map((id) => [id, readTuning(id, saved[id])]))
  return { ...learner, games: games as unknown as GamesTuning }
}

const isAttempt = (value: Fields): boolean =>
  isText(value.part) && isText(value.at) && isCount(value.accuracy) && isCount(value.speed)

const isKeyDay = (value: Fields): boolean =>
  isText(value.character) &&
  isText(value.day) &&
  isCount(value.presses) &&
  isCount(value.slips) &&
  isCount(value.time)

const isOwnText = (value: Fields): boolean =>
  isText(value.id) &&
  isText(value.title) &&
  isText(value.text) &&
  isText(value.createdAt) &&
  typeof value.withMarks === 'boolean' &&
  isCount(value.place)

const isScore = (value: Fields): boolean =>
  GAMES.includes(value.game as GameId) && isText(value.at) && isCount(value.score)

const listOf = <T>(value: unknown, isRight: (item: Fields) => boolean): T[] =>
  (Array.isArray(value) ? value.filter(isFields).filter(isRight) : []) as T[]

export function readSaved(value: unknown): LearningData {
  if (!isFields(value)) return nothingSaved()
  const learners = listOf<Learner>(value.learners, isLearner)
    .map(withKeyboard)
    .map(withFonts)
    .map(withSounds)
    .map(withStart)
    .map(withBackground)
    .map(withChoices)
    .map(withGames)
  const isKnown = (id: unknown) => learners.some((learner) => learner.id === id)
  return {
    learners,
    attempts: listOf<Attempt>(value.attempts, (item) => isAttempt(item) && isKnown(item.learnerId)),
    keyDays: listOf<KeyDay>(value.keyDays, (item) => isKeyDay(item) && isKnown(item.learnerId)),
    texts: listOf<OwnText>(value.texts, (item) => isOwnText(item) && isKnown(item.learnerId)),
    scores: listOf<GameScore>(value.scores, (item) => isScore(item) && isKnown(item.learnerId)),
    lastLearnerId: isKnown(value.lastLearnerId) ? (value.lastLearnerId as string) : null,
  }
}
