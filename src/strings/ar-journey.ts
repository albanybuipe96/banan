/** In the order of `CITIES`. */
export const cityNames: readonly string[] = [
  'الـمدينة',
  'مكّة',
  'البصرة',
  'الكوفة',
  'بغداد',
  'دمشق',
  'القدس',
  'الفسطاط',
  'القيروان',
  'قرطبة',
]

/** What each is known by, in the same order. */
const cityLines: readonly string[] = [
  'دار الـهجرة، ومسجد النبي ﷺ',
  'أمّ القرىٰ، والبيت الـحرام',
  'مدينة الـحسن البصري وابن سيرين',
  'مدينة ابن مسعود رضي الله عنه وأصحابه',
  'مدينة السلام، ومدينة الإمام أحمد',
  'مدينة ابن عساكر صاحب التاريخ',
  'بيت الـمقدس، والـمسجد الأقصىٰ',
  'أولىٰ مدن الإسلام بمصر، ومدينة الليث بن سعد',
  'مدينة سُحنون صاحب الـمدوّنة',
  'مدينة بَقيّ بن مَخلَد وابن عبد البرّ',
]

export const journey = {
  map: 'خريطة الرحلة',
  about: (city: number) => cityLines[city]!,
  setOff: (next: number) => `إلـىٰ ${cityNames[next]}`,
  to: (next: number) => cityNames[next]!,
  water: 'الـماء',
  begins: 'اكتب السطر لتبدأ الـمسير',
  stopped: 'نفد الـماء',
  stoppedHint: (city: number) => `مدينتك ${cityNames[city]} محفوظة لك، ومنها تكمل الرحلة.`,
  goOn: 'أكمل الرحلة',
  finished: 'تمّت الرحلة',
  finishedHint: 'من الـمدينة إلـىٰ قرطبة، سطرًا بعد سطر.',
  anew: 'رحلة جديدة',
}
