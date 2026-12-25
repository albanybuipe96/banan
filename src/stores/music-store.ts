/**
 * The music on this computer, for every learner on it. Whether it plays and how loud belong to the
 * learner (`Sounds`); playing it is `composables/use-music.ts`.
 */
import { defineStore } from 'pinia'
import { trackAfter, trackName, type Track } from '@/domain/sounds/tracks'
import type { MusicStorage } from '@/storage/music-storage'

let storage: MusicStorage | null = null
let measure: (file: Blob) => Promise<number> = async () => 1

export type MusicProblem = 'notMusic' | 'notSaved'

export const useMusicStore = defineStore('music', {
  state: () => ({
    tracks: [] as Track[],
    currentId: null as string | null,
    /** Files are being read. */
    isAdding: false,
    /** What went wrong with the last files added, and with which. */
    problem: null as { kind: MusicProblem; names: string[] } | null,
  }),
  getters: {
    current: (state): Track | null =>
      state.tracks.find(({ id }) => id === state.currentId) ?? state.tracks[0] ?? null,
  },
  actions: {
    async start(chosen: MusicStorage, measureWith: typeof measure) {
      storage = chosen
      measure = measureWith
      // without storage (a private window, say) there is just no music
      this.tracks = await chosen.list().catch(() => [])
    },

    /** Those that can be are added, and the others named. */
    async add(files: readonly File[]) {
      this.isAdding = true
      this.problem = null
      for (const file of files) {
        const problem = await this.addOne(file)
        if (problem) {
          const names: string[] = [...(this.problem?.names ?? []), trackName(file.name)]
          this.problem = { kind: problem, names }
        }
      }
      this.isAdding = false
    },

    async addOne(file: File): Promise<MusicProblem | null> {
      const name = trackName(file.name)
      // added before: once is enough
      const id = `${file.size}-${name}`
      if (this.tracks.some((track) => track.id === id)) return null
      let gain: number
      try {
        gain = await measure(file)
      } catch {
        return 'notMusic'
      }
      const track = { id, name, gain }
      try {
        await storage!.add(track, file)
      } catch {
        return 'notSaved'
      }
      this.tracks = [...this.tracks, track]
      return null
    },

    async remove(id: string) {
      // first the file: once it has left the list, it is gone for good
      await storage?.remove(id).catch(() => {})
      if (this.current?.id === id) this.next()
      this.tracks = this.tracks.filter((track) => track.id !== id)
      if (!this.tracks.length) this.currentId = null
    },

    play(id: string) {
      this.currentId = id
    },

    next() {
      this.currentId = trackAfter(this.tracks, this.current?.id ?? null)?.id ?? null
    },

    read: (id: string): Promise<Blob | null> =>
      storage ? storage.read(id).catch(() => null) : Promise.resolve(null),
  },
})
