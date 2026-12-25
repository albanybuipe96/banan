/** The fonts a learner can choose, all built in (styles/fonts.css, styles/fonts-to-choose.css). */
import type { FontId, Fonts } from '../../shared/learning'

/** The app's own first, then the nine that Madar offers, in its order. */
export const FONT_FAMILIES: Readonly<Record<FontId, string>> = {
  amiri: 'Amiri',
  'aref-ruqaa': 'Aref Ruqaa',
  'ibm-plex-sans-arabic': 'IBM Plex Sans Arabic',
  'el-messiri': 'El Messiri',
  katibeh: 'Katibeh',
  'scheherazade-new': 'Scheherazade New',
  'noto-kufi-arabic': 'Noto Kufi Arabic',
  'reem-kufi': 'Reem Kufi',
  'noto-naskh-arabic': 'Noto Naskh Arabic',
  'markazi-text': 'Markazi Text',
  alkalami: 'Alkalami',
  ruwudu: 'Ruwudu',
}

export const isFont = (value: unknown): value is FontId =>
  typeof value === 'string' && Object.hasOwn(FONT_FAMILIES, value)

/** A font for CSS; what it lacks (Latin letters, the full stop) comes from the app's own. */
export const fontStack = (font: FontId): string =>
  `'${FONT_FAMILIES[font]}', 'IBM Plex Sans Arabic', system-ui, sans-serif`

/** The style variables that set a learner's fonts; null leaves one as it comes (base.css). */
export function fontVariables(fonts: Fonts): Record<string, string | null> {
  const ofInterface = fonts.interface === 'own' ? null : fontStack(fonts.interface)
  return {
    '--font-letters': fontStack(fonts.texts),
    '--font-text': ofInterface,
    '--font-title': ofInterface,
  }
}
