/** In the order of `CITIES`. */
export const cityNames: readonly string[] = [
  'al-Madīnah',
  'Makkah',
  'al-Baṣrah',
  'al-Kūfah',
  'Baghdad',
  'Damascus',
  'al-Quds',
  'al-Fusṭāṭ',
  'al-Qayrawān',
  'Qurṭubah',
]

const cityLines: readonly string[] = [
  'The home of the Hijrah, and the mosque of the Prophet ﷺ',
  'Umm al-Qurā, and the Sacred House',
  'City of al-Ḥasan al-Baṣrī and Ibn Sīrīn',
  'City of Ibn Masʿūd, may Allah be pleased with him, and his companions',
  'The City of Peace, and the city of Imām Aḥmad',
  'City of Ibn ʿAsākir, author of the History',
  'Bayt al-Maqdis, and al-Masjid al-Aqṣā',
  'The first Muslim city in Egypt, and the city of al-Layth ibn Saʿd',
  'City of Saḥnūn, author of the Mudawwanah',
  'City of Baqī ibn Makhlad and Ibn ʿAbd al-Barr',
]

export const journey = {
  map: 'Map of the journey',
  about: (city: number) => cityLines[city]!,
  setOff: (next: number) => `On to ${cityNames[next]}`,
  to: (next: number) => cityNames[next]!,
  water: 'Water',
  begins: 'Type the line to set off',
  stopped: 'The water has run out',
  stoppedHint: (city: number) => `${cityNames[city]} is kept for you, and you go on from there.`,
  goOn: 'Go on',
  finished: 'Journey complete',
  finishedHint: 'From al-Madīnah to Qurṭubah, line by line.',
  anew: 'A new journey',
}
