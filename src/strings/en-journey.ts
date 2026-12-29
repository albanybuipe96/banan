/** In the order of `CITIES`. */
export const cityNames: readonly string[] = [
  'al-Baṣrah',
  'Ṣanʿāʾ',
  'Ḥulwān',
  'Dimyāṭ',
  'al-Kūfah',
  'al-Marāghah',
]

const cityLines: readonly (readonly [title: string, about: string])[] = [
  ['Maqāmāt al-Ḥarīrī', 'From al-Baṣrah, his city, with al-Ḥārith ibn Hammām.'],
  ['The Maqāmah of Ṣanʿāʾ', 'A preacher moves the people to tears.'],
  ['The Maqāmah of Ḥulwān', 'The search for adab, and poets put to the test.'],
  ['The Maqāmah of Dimyāṭ', 'Travel by night, and what a friend is owed.'],
  ['The Maqāmah of al-Kūfah', 'Talk in the night, and a guest at the door.'],
  ['The Maqāmah of al-Marāghah', 'A letter: one word without dots, the next all dotted.'],
]

export const journey = {
  map: 'Map of the journey',
  title: (city: number) => cityLines[city]![0],
  about: (city: number) => cityLines[city]![1],
  words: 'Some of its words',
  abuZayd: 'Abū Zayd al-Sarūjī',
  setOff: (next: number) => `On to ${cityNames[next]}`,
  to: (next: number) => cityNames[next]!,
  water: 'Water',
  begins: 'Type the line to set off',
  stopped: 'The water has run out',
  stoppedHint: (city: number) => `You reached ${cityNames[city]}, and go on from there.`,
  goOn: 'Go on',
  finished: 'Road’s end',
  finishedHint: 'More cities are to come, in shāʾ Allāh.',
  anew: 'A new journey',
}
