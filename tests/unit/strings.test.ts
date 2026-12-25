import { afterEach, describe, expect, it } from 'vitest'
import { currentLanguage, setLanguage, t } from '@/strings'
import { ar } from '@/strings/ar'
import { en } from '@/strings/en'

type Tree = Readonly<Record<string, unknown>>

/** Every string of a set, by its path; functions are left to the tests of their pages. */
function stringsOf(tree: Tree, path = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]): [string, string][] => {
    const here = `${path}.${key}`
    if (typeof value === 'string') return [[here, value]]
    return value && typeof value === 'object' ? stringsOf(value as Tree, here) : []
  })
}

/** Arabic on purpose: the app's name, the letters that tell keyboards apart, and a font's sample. */
const STAYS_ARABIC = /^\.(common\.appName|learners\.layoutLetters\.|panels\.fontSample)/

afterEach(() => setLanguage('ar'))

describe('the English of the interface', () => {
  it('has every string of the Arabic, and no Arabic left in it', () => {
    const english = stringsOf(en)
    const paths = (strings: [string, string][]) => strings.map(([path]) => path).sort()
    expect(paths(english)).toEqual(paths(stringsOf(ar)))
    const left = english.filter(
      ([path, text]) => !STAYS_ARABIC.test(path) && /[\u0621-\u064a]/.test(text),
    )
    expect(left).toEqual([])
  })

  it('takes the place of the Arabic at once, digits too', () => {
    expect([t.panels.titles.settings, t.common.number(12)]).toEqual(['الإعدادات', '١٢'])
    setLanguage('en')
    expect(currentLanguage()).toBe('en')
    expect([t.panels.titles.settings, t.common.number(12)]).toEqual(['Settings', '12'])
    expect(t.common.digits('01:20')).toBe('01:20')
  })

  it('counts one and many', () => {
    expect([en.texts.words(1), en.texts.words(3)]).toEqual(['1 word', '3 words'])
  })
})
