import { spelledWords } from './word-list'

/**
 * Vowelled words for the tashkīl branch (lessons 24 and 25). Written for this app and awaiting the
 * maintainer's review.
 */
export const TASHKEEL_WORDS: Readonly<Record<number, readonly string[]>> = {
  // fatḥa, ḍamma, kasra, sukūn
  24: spelledWords(`كَتَبَ ذَهَبَ فَتَحَ نَصَرَ جَلَسَ عَلِمَ سَمِعَ شَرِبَ كَرُمَ حَسُنَ يَكْتُبُ يَذْهَبُ
    يَعْلَمُ يَسْمَعُ يَشْرَبُ الْقَلَمُ الْكِتَابُ الْعِلْمُ الْبَيْتُ الْفَجْرُ الْـمَسْجِدُ الْـحَمْدُ الْـخَيْرُ
    قُلْ مَنْ هَلْ نَحْنُ هُوَ هِيَ أَنْتَ لَكَ عَلَيْهِ مِنْهُ`),
  // and shadda with the tanwīns
  25: spelledWords(`رَبٌّ حَقٌّ كُلٌّ نَبِيٌّ سَيِّدٌ مُحَمَّدٌ مُعَلِّمٌ مُدَرِّسٌ جَنَّةٌ أُمَّةٌ قُوَّةٌ كِتَابٌ كِتَابًا
    كِتَابٍ عِلْمًا عِلْمٍ قَلَمٌ بَيْتٍ يَوْمًا شُكْرًا مَرْحَبًا عَلَّمَ كَرَّمَ إِنَّ ثُمَّ الشَّمْسُ النُّورُ السَّلَامُ
    الصَّلَاةُ الرَّحْمَةُ الدَّرْسُ التَّوْبَةُ`),
}
