import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Track } from '@/domain/sounds/tracks'
import type { MusicStorage } from '@/storage/music-storage'
import { useMusicStore } from '@/stores/music-store'

const file = (name: string, content = name) => new File([content], name)

function fakeMusic() {
  const saved = new Map<string, Track>()
  const state = { isFull: false }
  const storage: MusicStorage = {
    list: async () => [...saved.values()],
    read: async (id) => (saved.has(id) ? new Blob([id]) : null),
    add: async (track) => {
      if (state.isFull) throw new Error('full')
      saved.set(track.id, track)
    },
    remove: async (id) => void saved.delete(id),
  }
  return { storage, saved, state }
}
const measure = async (music: Blob) => {
  if ((await music.text()).startsWith('text')) throw new Error('not music')
  return 0.5
}

beforeEach(() => setActivePinia(createPinia()))

describe('the music', () => {
  it('is kept, once each, and played in its order', async () => {
    const { storage, saved } = fakeMusic()
    const music = useMusicStore()
    await music.start(storage, measure)
    expect(music.current).toBeNull()
    await music.add([file('one.mp3'), file('two.mp3'), file('one.mp3')])
    expect(music.tracks.map(({ name, gain }) => [name, gain])).toEqual([
      ['one', 0.5],
      ['two', 0.5],
    ])
    expect(saved.size).toBe(2)
    expect(music.current?.name).toBe('one')
    music.next()
    expect(music.current?.name).toBe('two')
    music.next()
    expect(music.current?.name).toBe('one')
  })

  it('names the files that are not music, or found no room, and adds the others', async () => {
    const { storage, state } = fakeMusic()
    const music = useMusicStore()
    await music.start(storage, measure)
    await music.add([file('notes.txt', 'text'), file('one.mp3')])
    expect(music.problem).toEqual({ kind: 'notMusic', names: ['notes'] })
    expect(music.tracks).toHaveLength(1)
    state.isFull = true
    await music.add([file('two.mp3')])
    expect(music.problem).toEqual({ kind: 'notSaved', names: ['two'] })
    expect([music.tracks.length, music.isAdding]).toEqual([1, false])
  })

  it('goes on with the next when the one playing is taken away', async () => {
    const { storage, saved } = fakeMusic()
    const music = useMusicStore()
    await music.start(storage, measure)
    await music.add([file('one.mp3'), file('two.mp3'), file('three.mp3')])
    music.play(music.tracks[1]!.id)
    await music.remove(music.tracks[1]!.id)
    expect(music.current?.name).toBe('three')
    await music.remove(music.tracks[0]!.id)
    expect(music.current?.name).toBe('three')
    await music.remove(music.tracks[0]!.id)
    expect([music.current, saved.size]).toEqual([null, 0])
  })

  it('is none where nothing can be kept', async () => {
    const music = useMusicStore()
    await music.start(
      { ...fakeMusic().storage, list: () => Promise.reject(new Error('private')) },
      measure,
    )
    expect(music.tracks).toEqual([])
  })
})
