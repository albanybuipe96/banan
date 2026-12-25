/** Plays the keys' sounds through Web Audio, which starts them at once; an <audio> would lag. */
import { pitchOf, renderKeySound, type Heard, type KeyMove } from '@/domain/sounds/key-sounds'
import type { KeySoundId } from '../../shared/learning'

let audio: AudioContext | null = null
const rendered = new Map<string, AudioBuffer | null>()

function bufferOf(context: AudioContext, sound: Heard, move: KeyMove): AudioBuffer | null {
  const id = `${sound}-${move}`
  if (!rendered.has(id)) {
    const samples = renderKeySound(sound, move, context.sampleRate)
    const buffer = samples && context.createBuffer(1, samples.length, context.sampleRate)
    buffer?.getChannelData(0).set(samples!)
    rendered.set(id, buffer)
  }
  return rendered.get(id)!
}

/** @param gain 0 to 1 */
export function playKey(sound: KeySoundId, move: KeyMove, code: string, gain: number): void {
  if (sound === 'none' || gain === 0 || typeof AudioContext === 'undefined') return
  // made at the first key: a browser lets no page make a sound before the learner does something
  audio ??= new AudioContext({ latencyHint: 'interactive' })
  if (audio.state === 'suspended') void audio.resume()
  const buffer = bufferOf(audio, sound, move)
  if (!buffer) return
  const source = new AudioBufferSourceNode(audio, {
    buffer,
    playbackRate: pitchOf(code, Math.random()),
  })
  source.connect(new GainNode(audio, { gain })).connect(audio.destination)
  source.start()
}
