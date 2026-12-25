/**
 * The music the learner added, kept on this computer in IndexedDB, which the desktop app has too
 * (in its data folder). It holds whole files, which the database of learners and the browser's
 * small storage are not made for. The app itself comes with no music.
 */
import type { Track } from '@/domain/sounds/tracks'

export interface MusicStorage {
  /** In the order they were added. */
  list(): Promise<Track[]>
  read(id: string): Promise<Blob | null>
  add(track: Track, file: Blob): Promise<void>
  remove(id: string): Promise<void>
}

const NAME = 'banan-music'
const TRACKS = 'tracks'
type Saved = Track & { file: Blob; order: number }

const done = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

function open(): Promise<IDBDatabase> {
  const request = indexedDB.open(NAME, 1)
  request.onupgradeneeded = () => request.result.createObjectStore(TRACKS, { keyPath: 'id' })
  return done(request)
}

async function use<T>(
  mode: IDBTransactionMode,
  work: (tracks: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open()
  try {
    const transaction = db.transaction(TRACKS, mode)
    const written = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onabort = () => reject(transaction.error)
    })
    // a full disk only shows when the whole transaction ends
    const [result] = await Promise.all([done(work(transaction.objectStore(TRACKS))), written])
    return result
  } finally {
    db.close()
  }
}

export const browserMusic: MusicStorage = {
  async list() {
    const saved = await use<Saved[]>('readonly', (tracks) => tracks.getAll())
    return saved.sort((a, b) => a.order - b.order).map(({ id, name, gain }) => ({ id, name, gain }))
  },
  async read(id) {
    const saved = await use<Saved | undefined>('readonly', (tracks) => tracks.get(id))
    return saved?.file ?? null
  },
  async add(track, file) {
    await use('readwrite', (tracks) => tracks.put({ ...track, file, order: Date.now() }))
  },
  async remove(id) {
    await use('readwrite', (tracks) => tracks.delete(id))
  },
}
