/** Counting in English: 1 word, 3 words. */
export const countOf =
  (one: string, many: string) =>
  (count: number): string =>
    `${count} ${count === 1 ? one : many}`
