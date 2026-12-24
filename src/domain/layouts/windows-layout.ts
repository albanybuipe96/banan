import type { KeyboardLayout } from './types'

/**
 * The Windows «Arabic (101)» layout, called «Arabic - PC» on the Mac. From the Unicode project's
 * key maps (CLDR 43, ar-t-k0-windows). The keys that type two letters at once (لا and its hamza
 * forms) are kept as those two letters.
 */
export const WINDOWS_LAYOUT: KeyboardLayout = {
  id: 'windows',
  characters: {
    Backquote: { base: 'ذ', shift: '\u0651' }, // shadda
    Digit1: { base: '1', shift: '!' },
    Digit2: { base: '2', shift: '@' },
    Digit3: { base: '3', shift: '#' },
    Digit4: { base: '4', shift: '$' },
    Digit5: { base: '5', shift: '%' },
    Digit6: { base: '6', shift: '^' },
    Digit7: { base: '7', shift: '&' },
    Digit8: { base: '8', shift: '*' },
    Digit9: { base: '9', shift: ')' },
    Digit0: { base: '0', shift: '(' },
    Minus: { base: '-', shift: '_' },
    Equal: { base: '=', shift: '+' },
    KeyQ: { base: 'ض', shift: '\u064e' }, // fatha
    KeyW: { base: 'ص', shift: '\u064b' }, // fathatan
    KeyE: { base: 'ث', shift: '\u064f' }, // damma
    KeyR: { base: 'ق', shift: '\u064c' }, // dammatan
    KeyT: { base: 'ف', shift: 'لإ' },
    KeyY: { base: 'غ', shift: 'إ' },
    KeyU: { base: 'ع', shift: '‘' },
    KeyI: { base: 'ه', shift: '÷' },
    KeyO: { base: 'خ', shift: '×' },
    KeyP: { base: 'ح', shift: '؛' },
    BracketLeft: { base: 'ج', shift: '<' },
    BracketRight: { base: 'د', shift: '>' },
    KeyA: { base: 'ش', shift: '\u0650' }, // kasra
    KeyS: { base: 'س', shift: '\u064d' }, // kasratan
    KeyD: { base: 'ي', shift: ']' },
    KeyF: { base: 'ب', shift: '[' },
    KeyG: { base: 'ل', shift: 'لأ' },
    KeyH: { base: 'ا', shift: 'أ' },
    KeyJ: { base: 'ت', shift: 'ـ' },
    KeyK: { base: 'ن', shift: '،' },
    KeyL: { base: 'م', shift: '/' },
    Semicolon: { base: 'ك', shift: ':' },
    Quote: { base: 'ط', shift: '"' },
    KeyZ: { base: 'ئ', shift: '~' },
    KeyX: { base: 'ء', shift: '\u0652' }, // sukun
    KeyC: { base: 'ؤ', shift: '}' },
    KeyV: { base: 'ر', shift: '{' },
    KeyB: { base: 'لا', shift: 'لآ' },
    KeyN: { base: 'ى', shift: 'آ' },
    KeyM: { base: 'ة', shift: '’' },
    Comma: { base: 'و', shift: ',' },
    Period: { base: 'ز', shift: '.' },
    Slash: { base: 'ظ', shift: '؟' },
    Space: { base: ' ' },
  },
}
