import type { KeyboardLayout } from './types'

/**
 * Apple's own arrangement, «Arabic» on the Mac; the iPad's letters lie much the same. From the Unicode project's key maps (CLDR 43, ar-t-k0-osx), which
 * describe macOS 10.9: to be checked on a real Mac before 1.0 (docs/PLAN.md, section 3). Of the
 * Option characters only the two that Arabic text needs are kept: the dagger alif and ٱ.
 */
export const MAC_APPLE_LAYOUT: KeyboardLayout = {
  id: 'mac-apple',
  keys: 'mac',
  characters: {
    Backquote: { base: 'ـ' },
    Digit1: { base: '١', shift: '!' },
    Digit2: { base: '٢', shift: '@' },
    Digit3: { base: '٣', shift: '#' },
    Digit4: { base: '٤', shift: '$' },
    Digit5: { base: '٥', shift: '٪' },
    Digit6: { base: '٦', shift: '^', option: 'ٱ' },
    Digit7: { base: '٧', shift: '&' },
    Digit8: { base: '٨', shift: '*' },
    Digit9: { base: '٩', shift: ')' },
    Digit0: { base: '٠', shift: '(' },
    Minus: { base: '-', shift: 'ـ' },
    Equal: { base: '=', shift: '+' },
    KeyQ: { base: 'ض', shift: '\u064e' }, // fatha
    KeyW: { base: 'ص', shift: '\u064b' }, // fathatan
    KeyE: { base: 'ث', shift: '\u0650' }, // kasra
    KeyR: { base: 'ق', shift: '\u064d' }, // kasratan
    KeyT: { base: 'ف', shift: '\u064f' }, // damma
    KeyY: { base: 'غ', shift: '\u064c' }, // dammatan
    KeyU: { base: 'ع', shift: '\u0652' }, // sukun
    KeyI: { base: 'ه', shift: '\u0651' }, // shadda
    KeyO: { base: 'خ', shift: ']' },
    KeyP: { base: 'ح', shift: '[' },
    BracketLeft: { base: 'ج', shift: '}' },
    BracketRight: { base: 'ة', shift: '{' },
    KeyA: { base: 'ش', shift: '«' },
    KeyS: { base: 'س', shift: '»' },
    KeyD: { base: 'ي', shift: 'ى' },
    KeyF: { base: 'ب' },
    KeyG: { base: 'ل' },
    KeyH: { base: 'ا', shift: 'آ', option: '\u0670' }, // dagger alif
    KeyJ: { base: 'ت' },
    KeyK: { base: 'ن', shift: '٫' },
    KeyL: { base: 'م', shift: '٬' },
    Semicolon: { base: 'ك', shift: ':' },
    Quote: { base: '؛', shift: '"' },
    KeyZ: { base: 'ظ', shift: "'" },
    KeyX: { base: 'ط' },
    KeyC: { base: 'ذ', shift: 'ئ' },
    KeyV: { base: 'د', shift: 'ء' },
    KeyB: { base: 'ز', shift: 'أ' },
    KeyN: { base: 'ر', shift: 'إ' },
    KeyM: { base: 'و', shift: 'ؤ' },
    Comma: { base: '،', shift: '>' },
    Period: { base: '.', shift: '<' },
    Slash: { base: '/', shift: '؟' },
    Space: { base: ' ' },
  },
}
