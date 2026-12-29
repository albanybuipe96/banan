/** In the order of `CITIES`. */
export const cityNames: readonly string[] = [
  'البصرة',
  'صنعاء',
  'حلوان',
  'دمياط',
  'الكوفة',
  'الـمراغة',
]

/** The maqāmah of each, and what it tells; the first is the author's own city, where the road begins. */
const cityLines: readonly (readonly [title: string, about: string])[] = [
  ['مقامات الـحريري', 'من مدينته البصرة، مع الـحارث بن همّام.'],
  ['الـمقامة الصنعانية', 'واعظ يبكي الناس بسجعه.'],
  ['الـمقامة الـحُلوانية', 'طلب الأدب، وامتـحان الشعراء.'],
  ['الـمقامة الدمياطية', 'سفر بالليل، وحديث في حقّ الصاحب.'],
  ['الـمقامة الكوفية', 'سمر، وضيف يطرق الباب.'],
  ['الـمقامة الـمراغية', 'رسالة كلمة منها بلا نقط، وكلمة منقوطة.'],
]

export const journey = {
  map: 'خريطة الرحلة',
  title: (city: number) => cityLines[city]![0],
  about: (city: number) => cityLines[city]![1],
  words: 'من ألفاظها',
  abuZayd: 'أبو زيد السروجي',
  setOff: (next: number) => `إلـىٰ ${cityNames[next]}`,
  to: (next: number) => cityNames[next]!,
  water: 'الـماء',
  begins: 'اكتب السطر لتبدأ الـمسير',
  stopped: 'نفد الـماء',
  stoppedHint: (city: number) => `بلغتَ ${cityNames[city]}، ومنها تكمل الرحلة.`,
  goOn: 'أكمل الرحلة',
  finished: 'بلغتَ آخر الطريق',
  finishedHint: 'ومدن أخرىٰ من الـمقامات آتية بإذن الله.',
  anew: 'رحلة جديدة',
}
