import { countOf } from './en-count'

export const texts = {
  add: 'Add a text',
  none: 'Paste a text from a lesson or a book, and practise typing it as you do the essays. A long one is typed in sittings, each going on from the last.',
  content: 'Text',
  title: 'Title',
  titleHint: 'How the text begins, if left empty',
  edit: (title: string) => `Edit ${title}`,
  remove: 'Remove the text',
  confirmRemoval: (title: string) => `Remove “\u2068${title}\u2069” from your texts?`,
  withMarks: 'Type its tashkīl and taṭwīl',
  leftOut: 'Left out, as the Arabic keyboard doesn’t have it:',
  problems: {
    empty: 'Paste an Arabic text first.',
    tooLong: 'The text is longer than can be saved. Divide it into two or more.',
  },
  words: countOf('word', 'words'),
  reached: (share: number) => `${Math.max(1, Math.floor(share * 100))}% typed`,
  finished: 'Finished',
  unfinished: 'Go on from where you stopped',
}
