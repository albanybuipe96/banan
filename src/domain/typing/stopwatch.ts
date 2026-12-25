/**
 * The clock of a practice: it starts with the first key, and can be stopped and gone on with. It
 * shows how long the practice has lasted. Speed doesn't come from it: a long wait counts less there
 * (session.ts).
 */
export interface Stopwatch {
  /** Milliseconds counted before it last started. */
  counted: number
  /** When it last started; null while it stands still. */
  since: number | null
}

export const STOPPED: Stopwatch = { counted: 0, since: null }

export const timeOn = ({ counted, since }: Stopwatch, now: number): number =>
  since === null ? counted : counted + Math.max(now - since, 0)

export const started = (watch: Stopwatch, now: number): Stopwatch =>
  watch.since === null ? { ...watch, since: now } : watch

export const stopped = (watch: Stopwatch, now: number): Stopwatch => ({
  counted: timeOn(watch, now),
  since: null,
})

/** As 02:05, or 1:02:05 from an hour on. */
export function clockFace(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000)
  const two = (value: number) => String(value).padStart(2, '0')
  const minutes = `${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`
  const hours = Math.floor(seconds / 3600)
  return hours ? `${hours}:${minutes}` : minutes
}
