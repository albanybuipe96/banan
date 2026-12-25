import { arabicDigits } from '@/domain/arabic-digits'
import type { GameId } from '../../shared/learning'
import { cityNames } from './ar-journey'
import { countOf } from './ar-count'
import { practice } from './ar-practice'

const words = countOf('كلمة واحدة', 'كلمتان', 'كلمات', 'كلمة')
const links = countOf('حلقة واحدة', 'حلقتان', 'حلقات', 'حلقة')

export const games = {
  names: { rain: 'الـمطر', chain: 'السلسلة', memory: 'الـحفظ', race: 'السباق', journey: 'الرحلة' },
  about: {
    rain: 'تتساقط الكلمات، فاكتب كل واحدة قبل أن تبلغ الأرض.',
    chain: 'كل كلمة بلا خطأ حلقة، والـخطأ يقطع السلسلة.',
    memory: 'ترىٰ السطر لـحظة، ثم تكتبه من حفظك.',
    race: 'سابق سرعتك، وكلما سبقتَها زادت.',
    journey: 'سر بين مدن مقامات الـحريري، وكل سطر منها جزء من الطريق.',
  },
  score: {
    rain: words,
    chain: links,
    memory: words,
    race: practice.wordsPerMinute,
    journey: (city: number) => cityNames[city]!,
  },
  best: (id: GameId): string => (id === 'journey' ? 'أبعد مدينة' : 'أفضل نتيجة'),
  lives: (left: number) => `بقي لك ${arabicDigits(left)} من ثلاث`,
  wordsFrom:
    'الكلمات من الدروس التي بلغتَها ومن نصوصك، ويكثر فيها ما تخطئ فيه من الـحروف. وأسطر الرحلة كلها من مقامات الـحريري.',
  tooFewWords: 'تُفتح بقية الألعاب بعد أن تتعلّم مفاتيح الدرس الثالث، ففيها كلمات تكفي للّعب.',

  chainBegins: 'اكتب الكلمة لتبدأ السلسلة',
  memory: {
    seen: 'احفظ، ثم ابدأ متىٰ شئت',
    typed: 'اكتب ما حفظتَ',
    missed: 'كان السطر هكذا',
  },
  you: 'أنت',
  race: {
    waiting: 'ينطلق السباق مع أول مفتاح',
    running: '',
    won: 'سبقتَ!',
    lost: 'سبقك هٰذه الـمرّة',
  },

  over: 'انتهت اللعبة',
  newBest: 'هٰذه أفضل نتائجك!',
  again: 'مرّة أخرىٰ',
}
