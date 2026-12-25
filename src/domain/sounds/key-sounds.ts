/**
 * The sounds of the keys. They are worked out here, not recorded: a key's sound is a few short
 * bursts of noise (plastic and metal meeting) and a few tones that die away (what they are fixed to
 * ringing), each a layer below.
 */
import type { KeySoundId } from '../../../shared/learning'

interface Layer {
  /** Milliseconds after the key moves. */
  at: number
  /** In Hz: the middle of a noise, or a tone. */
  frequency: number
  /** Milliseconds until it is down to a third. */
  decay: number
  loudness: number
  /** For a noise, how wide it is in Hz; without it the layer is a tone. */
  width?: number
  /** For a tone that slides, where it slides to. */
  slidesTo?: number
}

/** A key going down, and coming up again. */
export type KeyMove = 'down' | 'up'
type Recipe = Readonly<Record<KeyMove, readonly Layer[]>>
export type Heard = Exclude<KeySoundId, 'none'>

export const KEY_SOUNDS: Readonly<Record<Heard, Recipe>> = {
  soft: {
    down: [
      { at: 0, frequency: 1100, width: 1100, decay: 7, loudness: 0.7 },
      { at: 5, frequency: 420, width: 420, decay: 16, loudness: 1 },
      { at: 5, frequency: 150, decay: 24, loudness: 0.45 },
    ],
    up: [{ at: 0, frequency: 1300, width: 1100, decay: 8, loudness: 0.3 }],
  },
  // the switch clicks first, then the key reaches the plate
  mechanical: {
    down: [
      { at: 0, frequency: 4300, width: 2600, decay: 3, loudness: 0.8 },
      { at: 9, frequency: 1900, width: 1300, decay: 9, loudness: 1 },
      { at: 9, frequency: 640, decay: 12, loudness: 0.22 },
      { at: 9, frequency: 210, decay: 24, loudness: 0.4 },
    ],
    up: [
      { at: 0, frequency: 3700, width: 2400, decay: 4, loudness: 0.45 },
      { at: 4, frequency: 820, decay: 9, loudness: 0.12 },
    ],
  },
  // the lever, then the type bar on the paper and its roller, with a little of the metal ringing
  typewriter: {
    down: [
      { at: 0, frequency: 2600, width: 2000, decay: 4, loudness: 0.35 },
      { at: 16, frequency: 2300, width: 2200, decay: 12, loudness: 1 },
      { at: 16, frequency: 130, decay: 38, loudness: 0.6 },
      { at: 16, frequency: 1270, decay: 34, loudness: 0.12 },
      { at: 16, frequency: 2190, decay: 26, loudness: 0.08 },
      { at: 58, frequency: 3100, width: 2000, decay: 6, loudness: 0.22 },
    ],
    up: [{ at: 0, frequency: 2400, width: 1800, decay: 7, loudness: 0.3 }],
  },
  wood: {
    down: [
      { at: 0, frequency: 1500, width: 1200, decay: 5, loudness: 0.5 },
      { at: 0, frequency: 610, decay: 20, loudness: 0.8 },
      { at: 0, frequency: 1490, decay: 9, loudness: 0.35 },
    ],
    up: [{ at: 0, frequency: 1700, width: 1200, decay: 5, loudness: 0.18 }],
  },
  drop: {
    down: [
      { at: 0, frequency: 520, slidesTo: 1350, decay: 26, loudness: 0.9 },
      { at: 0, frequency: 1900, width: 900, decay: 4, loudness: 0.12 },
    ],
    up: [],
  },
}

export const isKeySound = (value: unknown): value is KeySoundId =>
  value === 'none' || (typeof value === 'string' && Object.hasOwn(KEY_SOUNDS, value))

/** The same noise each time: a sound that is worked out again is the same sound. */
function noiseFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0
    return state / 2 ** 31
  }
}

/** Lets through what is near `frequency` (a two-pole resonator). */
function near(frequency: number, width: number, rate: number): (input: number) => number {
  const r = Math.exp((-Math.PI * width) / rate)
  const turn = 2 * r * Math.cos((2 * Math.PI * frequency) / rate)
  let [one, two] = [0, 0]
  return (input) => {
    const output = (1 - r) * input + turn * one - r * r * two
    two = one
    one = output
    return output
  }
}

/** Rises over half a millisecond, so that it starts without a crackle, then dies away. */
const strength = (ms: number, decay: number) => Math.min(ms / 0.5, 1) * Math.exp(-ms / decay)

function addLayer(sound: Float32Array, layer: Layer, rate: number, seed: number): void {
  const { at, frequency, decay, loudness, width, slidesTo = frequency } = layer
  const noise = noiseFrom(seed)
  const filter = width ? near(frequency, width, rate) : null
  const first = Math.round((at / 1000) * rate)
  let phase = 0
  for (let i = first; i < sound.length; i++) {
    const ms = ((i - first) / rate) * 1000
    const heard = filter ? filter(noise()) * 3 : Math.sin(phase)
    const now = slidesTo + (frequency - slidesTo) * Math.exp(-ms / decay)
    phase += (2 * Math.PI * now) / rate
    sound[i]! += heard * loudness * strength(ms, decay)
  }
}

const lengthOf = (layers: readonly Layer[]) =>
  Math.max(...layers.map(({ at, decay }) => at + decay * 7))

const PEAK = 0.9

/** The sound at `rate` samples a second; null where the key is silent. */
export function renderKeySound(sound: Heard, move: KeyMove, rate: number): Float32Array | null {
  const layers = KEY_SOUNDS[sound][move]
  if (!layers.length) return null
  const samples = new Float32Array(Math.ceil((lengthOf(layers) / 1000) * rate))
  layers.forEach((layer, index) => addLayer(samples, layer, rate, index + 1))
  // every sound is as loud as the others, and a key coming up is quieter than one going down
  const loudest = samples.reduce((most, value) => Math.max(most, Math.abs(value)), 0)
  const scale = (PEAK * (move === 'up' ? 0.35 : 1)) / loudest
  return samples.map((value) => value * scale)
}

/** Large keys sound deeper. */
const LARGE: Readonly<Record<string, number>> = {
  Space: 0.76,
  Enter: 0.84,
  Backspace: 0.88,
  ShiftLeft: 0.86,
  ShiftRight: 0.86,
}

/**
 * How high a key sounds (1 as rendered). No two keys of a real keyboard sound quite alike, nor
 * does one key twice: `chance`, from 0 to 1, is the difference this time.
 */
export function pitchOf(code: string, chance: number): number {
  const own = [...code].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 101, 7) / 100
  return (LARGE[code] ?? 1) * (0.96 + own * 0.06 + chance * 0.03)
}
