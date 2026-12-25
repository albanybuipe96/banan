/** A name for a file, without the characters that Windows or macOS refuse. */
export const fileName = (text: string, ending: string): string =>
  `${text
    .replace(/[\\/:*?"<>|\p{Cc}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)}.${ending}`
