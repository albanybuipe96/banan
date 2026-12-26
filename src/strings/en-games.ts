import type { GameId } from '../../shared/learning'
import { cityNames } from './en-journey'
import { countOf } from './en-count'
import { practice } from './en-practice'

const words = countOf('word', 'words')
const links = countOf('link', 'links')

export const games = {
  names: {
    rain: 'Rain',
    chain: 'The chain',
    memory: 'From memory',
    race: 'The race',
    journey: 'The journey',
  },
  about: {
    rain: 'Words fall. Type each before it reaches the ground.',
    chain: 'Each word without a slip is a link, and a slip breaks the chain.',
    memory: 'You see the line for a moment, then type it from memory.',
    race: 'Race your own speed. Each time you win, it goes faster.',
    journey: 'Travel the cities of al-Ḥarīrī’s maqāmāt. Every line of them is a part of the road.',
  },
  score: {
    rain: words,
    chain: links,
    memory: words,
    race: practice.wordsPerMinute,
    journey: (city: number) => cityNames[city]!,
  },
  best: (id: GameId): string => (id === 'journey' ? 'Furthest city' : 'Best'),
  lives: (left: number) => `${left} of three lives left`,
  wordsFrom:
    'The words are from the lessons you have reached and from your own texts, with more of the letters you often miss. Every line of the journey is from al-Ḥarīrī’s maqāmāt.',
  tooFewWords:
    'The other games open when you have learned the keys of lesson 3: then there are words enough to play with.',

  chainBegins: 'Type the word to begin the chain',
  memory: {
    seen: 'Remember it, then begin when you like',
    typed: 'Type what you remember',
    missed: 'This was the line',
    done: 'Well done!',
  },
  you: 'You',
  race: {
    waiting: 'The race begins with the first key',
    running: '',
    won: 'You won!',
    lost: 'It was faster this time',
  },

  tuning: {
    open: (name: string) => `Settings: ${name}`,
    speed: 'Speed',
    slower: 'Slower',
    faster: 'Faster',
    auto: 'Auto',
    number: (value: number) => String(value),
    words: {
      rain: 'How many words in the sky together?',
      chain: 'How many words do you see together?',
      memory: 'How many words in a line?',
      race: 'How many words in a race?',
    },
    gap: {
      rain: 'How many seconds between one word and the next?',
      chain: 'How many seconds of rest between two words?',
      memory: 'How many seconds of rest between two lines?',
      race: 'How many seconds of rest between two races?',
    },
    hint: {
      others:
        '“Auto” fits your speed in the lessons. Whatever you choose, the game grows harder little by little.',
      journey: 'The faster the journey, the sooner the water runs out.',
    },
    reset: 'Put it back as it was',
  },

  over: 'The game is over',
  newBest: 'Your best yet!',
  again: 'Again',
}
