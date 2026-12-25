/**
 * What is typed on the road to each city of the journey: lines of the maqāmah named after it, by
 * al-Ḥarīrī (d. 516), in the order they come there. The words and their vowels are the edition's in
 * al-Maktaba al-Shāmila (26585), and what a word means is from al-Sharīshī's commentary (760), shortened;
 * docs/TEXTS.md has the pages. The commas are ours, where the rhymes fall.
 */
import type { CityId } from '@/domain/games/cities'

export interface MaqamahLine {
  /** With its vowels, as it is shown under what is typed. */
  text: string
  word: string
  meaning: Readonly<Record<'ar' | 'en', string>>
}

const line = (text: string, word: string, ar: string, en: string): MaqamahLine => ({
  ...{ text, word },
  meaning: { ar, en },
})

export const MAQAMAT: Readonly<Partial<Record<CityId, readonly MaqamahLine[]>>> = {
  sanaa: [
    line(
      'اقتَعَدْتُ غارِبَ الاغتِرابِ، وأنْأتْني المَترَبَةُ عنِ الأتْرابِ',
      'الغارِب',
      'مقدَّم سنام البعير',
      'the front of a camel’s hump',
    ),
    line(
      'فدَخَلْتُها خاويَ الوِفاضِ، باديَ الإنْفاضِ',
      'الوِفاض',
      'جمع وَفْضة، وهي شبه الـجراب',
      'bags for one’s provisions',
    ),
    line(
      'يطْبَعُ الأسْجاعَ بجواهِرِ لفظِهِ، ويقْرَعُ الأسْماعَ بزَواجِرِ وعْظِهِ',
      'الزواجر',
      'النواهي',
      'words that restrain',
    ),
    line('أما الحِمامُ ميعادُكَ، فما إعدادُكَ', 'الـحِمام', 'الـموت', 'death'),
    line('وإلى اللهِ مَصيرُكَ، فمَن نصيرُكَ', 'الـمصير', 'الرجوع', 'the return'),
    line(
      'طالما أيْقَظَكَ الدّهرُ فتَناعَسْتَ، وجذَبَكَ الوعْظُ فتَقاعَسْتَ',
      'تقاعستَ',
      'تأخّرتَ ولم تنقد',
      'you held back',
    ),
  ],
  hulwan: [
    line('كلِفْتُ مُذْ ميطَتْ عنّي التّمائِمُ، ونِيطَتْ بيَ العَمائِمُ', 'نيطت', 'عُلّقت', 'were tied on'),
    line(
      'بأنْ أغْشى مَعانَ الأدَبِ، وأُنضيَ إليْهِ رِكابَ الطّلَبِ',
      'أُنضي',
      'أُهزل من طول السير',
      'I wear out by travel',
    ),
    line(
      'وأسْتَسْقي الوَبْلَ والطّلَّ، وأتعلّلُ بعَسى ولَعلَّ',
      'الوَبْل والطلّ',
      'أشدّ الـمطر وأضعفه',
      'heavy rain, and light',
    ),
    line('فلمّا حلَلْتُ حُلْوانَ، وقدْ بلَوْتُ الإخْوانَ', 'بلوتُ', 'جرّبتُ', 'I had tried'),
    line('وسَبَرْتُ الأوْزانَ، وخبَرْتُ ما شانَ وزانَ', 'شانَ وزانَ', 'عابَ وزيّنَ', 'disgraced, and adorned'),
    line('ويدَ الحقِّ تصْدَعُ رِداءَ الشّكِّ', 'تصدع', 'تشقّ', 'tears open'),
  ],
  dimyat: [
    line('ظعَنْتُ إلى دِمْياطَ، عامَ هِياطٍ ومِياطٍ', 'هِياط ومِياط', 'صياح ودفاع، أي هرج وخلاف', 'uproar'),
    line(
      'فحينَ ملِلْنا السُّرَى، ومِلْنا إلى الكَرى',
      'السُّرىٰ والكرىٰ',
      'السير بالليل، والنوم',
      'night travel, and sleep',
    ),
    line('صادَفْنا أرْضاً مُخضَلّةَ الرُّبا، مُعتلّةَ الصَّبا', 'مـخضلّة', 'مبتلّة بالندىٰ', 'wet with dew'),
    line('أرْعَى الجارَ ولوْ جارَ، وأبذُلُ الوِصالَ لمَنْ صالَ', 'جارَ', 'تعدّىٰ ومال عن الـحقّ', 'did wrong'),
    line(
      'وأنزّلُ سَميري منزِلَةَ أميري، وأُحِلُّ أنيسي محَلَّ رَئيسي',
      'السمير',
      'الرفيق في حديث الليل',
      'an evening companion',
    ),
    line(
      'فلمّا طالَ أمَدُ الانتِظارِ، ولاحَتِ الشمسُ في الأطْمارِ',
      'الأطمار',
      'الثياب البالية، يريد ضعف ضوئها',
      'rags: a fading light',
    ),
  ],
  kufah: [
    line(
      'سمَرْتُ بالكوفَةِ في ليلَةٍ أديمُها ذو لوْنَينِ',
      'الأديم',
      'الـجلد، يريد سوادًا وبياضًا',
      'skin: of dark and light',
    ),
    line('وقمرُها كتَعْويذٍ من لُجَينٍ', 'اللُّجَين', 'الفضّة', 'silver'),
    line(
      'فاستَهْوانا السّمَرُ، إلى أنْ غرَبَ القمَرُ، وغلَبَ السّهَرُ',
      'السمر',
      'الـحديث بالليل',
      'talk in the night',
    ),
    line(
      'سمِعْنا منَ البابِ نبْأةَ مُستَنْبِحٍ',
      'الـمستنبح',
      'تائه يـحكي نباح الكلاب لتـجيبه',
      'one lost, who barks for dogs to reply',
    ),
    line('ابتَدَرْنا فتْحَ البابِ، وتلَقّيناهُ بالتّرْحابِ', 'ابتدرنا', 'استبقنا', 'we raced one another'),
    line(
      'وشَرُّ الأضْيافِ مَنْ سامَ التّكليفَ، وآذَى المُضيفَ',
      'سامَ التكليف',
      'حمل مضيفه علـىٰ ما يشقّ',
      'burdened his host',
    ),
  ],
  maraghah: [
    line(
      'حضَرْتُ ديوانَ النّظرِ بالمَراغَةِ، وقدْ جَرى بهِ ذكْرُ البَلاغَةِ',
      'ديوان النظر',
      'مـجلس الـمناظرة',
      'a gathering for debate',
    ),
    line('وإذا عبّرَ حبّرَ، وإنْ أسهَبَ أذْهَبَ، وإذا أوْجَزَ أعْجَزَ', 'حبّرَ', 'حسّن الكلام', 'made it beautiful'),
    line('كُلُّ امرِئٍ أعْرَفُ بوسْمِ قِدْحِهِ، وسيَتَفرّى الليلُ عنْ صُبْحِهِ', 'القِدح', 'السهم', 'an arrow'),
    line('حُروفُ إحْدى كلِمتَيْها يعُمّها النَّقْطُ، وحُروفُ الأخْرى لمْ يُعْجَمْنَ قطُّ', 'يُعجَمن', 'يُنقَطن', 'are dotted'),
    line('وأعطَيْتَ القوْسَ بارِيَها، وأسْكَنْتَ الدّارَ بانِيَها', 'باريها', 'صانعها', 'its maker'),
    line(
      'الكرَمُ ثبّتَ اللهُ جيْشَ سُعودِكَ يَزينُ',
      'سرّ السطر',
      'كلمة بلا نقط، ثم كلمة كلها منقوطة',
      'no dots, then all dots',
    ),
  ],
}
