/**
 * Abū Zayd al-Sarūjī as al-Ḥārith sees him in each city, in al-Ḥarīrī's own words, from the same edition as
 * `maqamat.ts`; docs/TEXTS.md has the pages. The English is ours. `scenery/abu-zayd.ts` draws him so.
 */
import type { CityId } from '@/domain/games/cities'

interface Guise extends Readonly<Record<'ar' | 'en', string>> {
  /** On the ground, so that his name is written lower. */
  isSeated?: boolean
}

export const ABU_ZAYD: Readonly<Partial<Record<CityId, Guise>>> = {
  sanaa: {
    ar: 'عليْهِ أُهْبَةُ السّياحَةِ، وله رنّةُ النِّياحَةِ',
    en: 'A wandering worshipper, with a voice that wails',
  },
  hulwan: {
    isSeated: true,
    ar: 'ذو لِحْيَةٍ كثّةٍ، وهيئَةٍ رثّةٍ',
    en: 'Thick of beard, and shabby to look at',
  },
  dimyat: {
    isSeated: true,
    ar: 'أبا زيْدٍ وابنَهُ يتحادَثان، وعلَيهِما بُرْدانِ رثّانِ',
    en: 'Abū Zayd and his son in talk, in two worn cloaks',
  },
  kufah: {
    ar: 'أخا سِفارٍ طالَ واسْبَطَرّا، حتى انْثَنى مُحْقَوْقِفاً مُصْفَرّا',
    en: 'Bent and pale from his long travels',
  },
  maraghah: {
    isSeated: true,
    ar: 'كهْلٌ جالِسٌ في الحاشيةِ',
    en: 'A man of middle age, sitting at the edge',
  },
}
