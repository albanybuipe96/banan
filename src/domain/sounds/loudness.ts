/** How loud things are played. */

/**
 * What a slider's 0 to 100 is as a gain. Ears hear a tenth of the strength as about half as loud,
 * so an even slider needs a curve.
 */
export const gainOf = (volume: number): number => (volume / 100) ** 2

/** Every track is brought down to this (dB, against the loudest possible), about a quiet song. */
const QUIET_SONG = -20

/** What to multiply a track by so that no track is louder than the others. */
export function evenGain(samples: Float32Array): number {
  let sum = 0
  for (const value of samples) sum += value * value
  const strength = Math.sqrt(sum / Math.max(samples.length, 1))
  if (strength === 0) return 1
  // never above 1: a quiet recording stays as it is rather than being made to crackle
  return Math.min(1, 10 ** (QUIET_SONG / 20) / strength)
}
