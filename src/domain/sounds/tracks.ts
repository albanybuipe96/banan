/** The learner's own music, as the app lists it. */

export interface Track {
  id: string
  name: string
  /** What brings it to the loudness of the others (loudness.ts). */
  gain: number
}

/** A file's name made readable: without its ending, and with spaces for what stood for them. */
export function trackName(fileName: string): string {
  const name = fileName
    .replace(/\.[^.]{1,5}$/, '')
    .replace(/_+/g, ' ')
    .replace(/\.{2,}/g, ' … ')
    .replace(/(\S)-(?=\S)/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim()
  return name || fileName
}

/** The one after it, and after the last the first again. */
export function trackAfter(tracks: readonly Track[], id: string | null): Track | null {
  const index = tracks.findIndex((track) => track.id === id)
  return tracks[(index + 1) % tracks.length] ?? null
}
