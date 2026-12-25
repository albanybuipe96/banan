import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FONT_FAMILIES, fontVariables, isFont } from '@/domain/fonts'
import { DEFAULT_FONTS } from '../../shared/learning'

const css = ['fonts', 'fonts-to-choose']
  .map((name) => readFileSync(`src/styles/${name}.css`, 'utf8'))
  .join('')

describe('the fonts to choose', () => {
  it('are all built in, each with its licence', () => {
    const files = readdirSync('src/assets/fonts')
    for (const [id, family] of Object.entries(FONT_FAMILIES)) {
      expect(css, family).toMatch(new RegExp(`font-family: '?${family}'?;`))
      expect(files, family).toContain(`OFL-${id}.txt`)
      expect(files, family).toContain(`${id}-arabic-400-normal.woff2`)
    }
  })

  it('leave the interface as it comes until one is chosen, then set its titles too', () => {
    expect(fontVariables(DEFAULT_FONTS)).toMatchObject({
      '--font-text': null,
      '--font-title': null,
    })
    const chosen = fontVariables({ texts: 'katibeh', interface: 'el-messiri' })
    expect(chosen['--font-letters']).toMatch(/^'Katibeh'/)
    expect(chosen['--font-text']).toMatch(/^'El Messiri'/)
    expect(chosen['--font-title']).toBe(chosen['--font-text'])
  })

  it('never reach the keyboard', () => {
    const keyboard = readFileSync('src/styles/keyboard.css', 'utf8')
    for (const name of Object.keys(fontVariables(DEFAULT_FONTS))) {
      expect(keyboard).not.toContain(`var(${name})`)
    }
  })

  it('are told from what is not a font', () => {
    expect(['amiri', 'own', 'toString', 3].map(isFont)).toEqual([true, false, false, false])
  })
})
