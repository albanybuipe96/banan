import type { Passage } from '@/domain/drills/text-practice'

/** A text to type, and where it comes from. The source is shown beside it, never typed. */
export type { Passage }

/** Passages of one book: each text with its place in it. */
export const fromBook = (book: string, places: Readonly<Record<string, string>>): Passage[] =>
  Object.entries(places).map(([text, place]) => ({ text, source: `${book}، ${place}` }))
