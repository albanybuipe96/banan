import { describe, expect, it } from 'vitest'
import { isKeySound, KEY_SOUNDS, pitchOf, renderKeySound } from '@/domain/sounds/key-sounds'
import { evenGain, gainOf } from '@/domain/sounds/loudness'
import { trackAfter, trackName } from '@/domain/sounds/tracks'
import { t } from '@/strings/ar'

const RATE = 48_000
const sounds = Object.keys(KEY_SOUNDS) as (keyof typeof KEY_SOUNDS)[]
const loudest = (sound: Float32Array) => Math.max(...sound.map(Math.abs))

describe("the keys' sounds", () => {
  it.each(sounds)('%s is short, equally loud, and starts and ends in silence', (sound) => {
    const down = renderKeySound(sound, 'down', RATE)!
    expect(down.length / RATE).toBeLessThan(0.3)
    expect(loudest(down)).toBeCloseTo(0.9, 2)
    // no crackle at either end
    expect(Math.abs(down[0]!)).toBeLessThan(0.01)
    expect(Math.abs(down.at(-1)!)).toBeLessThan(0.01)
    // it is heard at once: most of it within 30 ms of the key
    expect(loudest(down.slice(0, RATE * 0.03))).toBeGreaterThan(0.6)
    const up = renderKeySound(sound, 'up', RATE)
    if (up) expect(loudest(up)).toBeLessThan(0.4)
  })

  it('are all named, and told from what is not a sound', () => {
    expect(Object.keys(t.sounds.keySounds)).toEqual([...sounds, 'none'])
    expect(['wood', 'none', 'toString', 1].map(isKeySound)).toEqual([true, true, false, false])
  })

  it('differ from key to key, and large keys are deeper', () => {
    expect(pitchOf('KeyF', 0.5)).not.toBe(pitchOf('KeyJ', 0.5))
    expect(pitchOf('KeyF', 0)).not.toBe(pitchOf('KeyF', 1))
    expect(pitchOf('Space', 1)).toBeLessThan(pitchOf('KeyF', 0))
  })
})

describe('loudness', () => {
  it('goes from silence to all of it', () => {
    expect([0, 50, 100].map(gainOf)).toEqual([0, 0.25, 1])
  })

  it('brings loud music down to the quiet, and leaves the quiet as it is', () => {
    const wave = (height: number) =>
      Float32Array.from({ length: 1000 }, (_, i) => height * (-1) ** i)
    expect(evenGain(wave(0.5)) * 0.5).toBeCloseTo(0.1)
    expect(evenGain(wave(0.05))).toBe(1)
    expect(evenGain(wave(0))).toBe(1)
  })
})

describe('tracks', () => {
  it('are named after their files, made readable', () => {
    expect(trackName('tala-layli.mp3')).toBe('tala layli')
    expect(trackName('أعمارنا_أعمالنا_-_ماهر_زين.mp3')).toBe('أعمارنا أعمالنا - ماهر زين')
    expect(trackName('مسكنه.....عليك.m4a')).toBe('مسكنه … عليك')
    expect(trackName('.mp3')).toBe('.mp3')
  })

  it('come one after another, and round again', () => {
    const tracks = ['a', 'b'].map((id) => ({ id, name: id, gain: 1 }))
    expect([null, 'a', 'b'].map((id) => trackAfter(tracks, id)?.id)).toEqual(['a', 'b', 'a'])
    expect(trackAfter([], null)).toBeNull()
  })
})
