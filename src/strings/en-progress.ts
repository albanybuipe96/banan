const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const noonOf = (date: string) => new Date(`${date}T12:00:00Z`)

export const progress = {
  period: 'Period',
  periods: { fortnight: 'Two weeks', quarter: 'Three months', all: 'Since the beginning' },
  practices: 'Practices',
  days: 'Days of practice',
  bestSpeed: 'Best speed',
  accuracy: 'Mean accuracy',
  nothing:
    'Practise once, and your progress day by day and the state of every key will appear here.',
  nothingInPeriod: 'No practices in this period.',
  nothingInWords: 'Speed appears when you type words.',

  speedByDay: 'Speed',
  accuracyByDay: 'Accuracy',
  masteryMark: 'Mastery',
  date: (date: string) => day.format(noonOf(date)),

  keys: 'State of the keys',
  measure: 'What to look at',
  measures: { accuracy: 'Accuracy', speed: 'Speed' },
  levels: {
    accuracy: ['Mastered', 'A few slips', 'Needs care', 'Often missed'],
    speed: ['As usual for you', 'A little slower', 'Slow', 'Very slow'],
  },
  notJudged: 'Not pressed often enough yet',
  presses: 'Presses',
  time: 'Time for a press',
  seconds: (milliseconds: number) => `${(milliseconds / 1000).toFixed(1)} s`,
  weakKeys: 'Keys that need care',
  practiseThem: 'Practise them',

  table: 'The numbers in a table',
  day: 'Day',
  key: 'Key',
  space: 'Space',
  count: (value: number) => String(value),
}
