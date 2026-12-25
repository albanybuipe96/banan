/**
 * A whole keyboard, key by key, as on a desk: every key in its place and of its size. Sizes are in
 * key widths (a letter's key is 1 wide); every row is ROW_WIDTH wide, as on real keyboards.
 */
import type { LayoutId } from '../layouts/types'

export const ROW_WIDTH = 15
export const ROW_COUNT = 5

export interface KeyShape {
  /** `KeyboardEvent.code`: also how a real press finds its key here. */
  code: string
  width: number
  /** What is written on a key that types nothing. */
  name?: string
}

const letters = (codes: string): KeyShape[] =>
  codes.split(' ').map((code) => ({ code: code.length === 1 ? `Key${code}` : code, width: 1 }))

const DIGITS = 'Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0'

interface Names {
  backspace: string
  tab: string
  caps: string
  enter: string
  shift: string
}

/** The four rows that both keyboards share, but for the words on the keys at their ends. */
const upperRows = (names: Names): KeyShape[][] => [
  [
    ...letters(`Backquote ${DIGITS} Minus Equal`),
    { code: 'Backspace', width: 2, name: names.backspace },
  ],
  [
    { code: 'Tab', width: 1.5, name: names.tab },
    ...letters('Q W E R T Y U I O P BracketLeft BracketRight'),
    { code: 'Backslash', width: 1.5, name: '\\' },
  ],
  [
    { code: 'CapsLock', width: 1.75, name: names.caps },
    ...letters('A S D F G H J K L Semicolon Quote'),
    { code: 'Enter', width: 2.25, name: names.enter },
  ],
  [
    { code: 'ShiftLeft', width: 2.25, name: names.shift },
    ...letters('Z X C V B N M Comma Period Slash'),
    { code: 'ShiftRight', width: 2.75, name: names.shift },
  ],
]

const MAC_ROWS: KeyShape[][] = [
  ...upperRows({
    backspace: 'delete',
    tab: 'tab',
    caps: 'caps lock',
    enter: 'return',
    shift: 'shift',
  }),
  [
    { code: 'Fn', width: 1, name: 'fn' },
    { code: 'ControlLeft', width: 1, name: 'control' },
    { code: 'AltLeft', width: 1, name: 'option' },
    { code: 'MetaLeft', width: 1.25, name: 'command' },
    { code: 'Space', width: 5.5 },
    { code: 'MetaRight', width: 1.25, name: 'command' },
    { code: 'AltRight', width: 1, name: 'option' },
    { code: 'ArrowLeft', width: 1, name: '←' },
    // ↑ and ↓ share one place, half a key each
    { code: 'ArrowUp ArrowDown', width: 1, name: '↑ ↓' },
    { code: 'ArrowRight', width: 1, name: '→' },
  ],
]

const WINDOWS_ROWS: KeyShape[][] = [
  ...upperRows({
    backspace: 'Backspace',
    tab: 'Tab',
    caps: 'Caps Lock',
    enter: 'Enter',
    shift: 'Shift',
  }),
  [
    { code: 'ControlLeft', width: 1.25, name: 'Ctrl' },
    { code: 'MetaLeft', width: 1.25, name: 'Win' },
    { code: 'AltLeft', width: 1.25, name: 'Alt' },
    { code: 'Space', width: 6.25 },
    { code: 'AltRight', width: 1.25, name: 'Alt' },
    { code: 'MetaRight', width: 1.25, name: 'Win' },
    { code: 'ContextMenu', width: 1.25, name: 'Menu' },
    { code: 'ControlRight', width: 1.25, name: 'Ctrl' },
  ],
]

export const KEY_ROWS: Readonly<Record<LayoutId, readonly (readonly KeyShape[])[]>> = {
  mac: MAC_ROWS,
  windows: WINDOWS_ROWS,
}

export interface Point {
  x: number
  y: number
}

/** The middle of each key, in key widths from the top left corner. */
function findCentres(rows: readonly (readonly KeyShape[])[]): ReadonlyMap<string, Point> {
  const centres = new Map<string, Point>()
  rows.forEach((row, index) => {
    let left = 0
    for (const { code, width } of row) {
      centres.set(code, { x: left + width / 2, y: index + 0.5 })
      left += width
    }
  })
  return centres
}

export const KEY_CENTRES: Readonly<Record<LayoutId, ReadonlyMap<string, Point>>> = {
  mac: findCentres(MAC_ROWS),
  windows: findCentres(WINDOWS_ROWS),
}

/** The Latin letter or sign printed beside the Arabic one. */
const LATIN: Readonly<Record<string, string>> = {
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
}
export const latinOf = (code: string): string =>
  LATIN[code] ?? /^(?:Key|Digit)(.)$/.exec(code)?.[1] ?? ''
