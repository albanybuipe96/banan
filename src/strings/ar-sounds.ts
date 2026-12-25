import type { KeySoundId } from '../../shared/learning'

const keySounds: Readonly<Record<KeySoundId, string>> = {
  soft: 'هادئ',
  mechanical: 'ميكانيكي',
  typewriter: 'آلة كاتبة',
  wood: 'خشب',
  drop: 'قطرة',
  none: 'بلا صوت',
}

export const sounds = {
  keys: 'صوت الـمفاتيح',
  keySounds,
  keysVolume: 'علوّ صوت الـمفاتيح',
  music: 'الـخلفية الصوتية',
  playMusic: 'تشغيل الـخلفية',
  musicVolume: 'علوّ الـخلفية',
  noMusic: 'أضف ما تحب من الأناشيد من جهازك، فتسمعها وأنت تتدرّب. وتبقىٰ علـىٰ هٰذا الـجهاز وحده.',
  add: 'إضافة ملفات صوتية',
  adding: 'جارٍ الإضافة…',
  remove: (name: string) => `إزالة ${name}`,
  problems: {
    notMusic: 'ليس ملفًا صوتيًا يمكن تشغيله:',
    notSaved: 'تعذّر حفظ الـملف، ولعلّ الـمساحة لا تكفي:',
  },
}
