/**
 * The typing keys and the finger that presses each one, in touch typing. The places are the same
 * on both layouts; only the characters differ.
 */
import type { Finger, Hand, KeyPlace, RowName } from './types'

/** The fingers of a row's first ten keys, from the left; keys after them belong to the last. */
const FINGERS: readonly [Hand, Finger][] = [
  ['left', 'little'],
  ['left', 'ring'],
  ['left', 'middle'],
  ['left', 'index'],
  ['left', 'index'],
  ['right', 'index'],
  ['right', 'index'],
  ['right', 'middle'],
  ['right', 'ring'],
  ['right', 'little'],
]

const letterCodes = (letters: string) => [...letters].map((letter) => `Key${letter}`)
const digitCodes = [...'1234567890'].map((digit) => `Digit${digit}`)

const row = (name: RowName, codes: string[]): KeyPlace[] =>
  codes.map((code, index) => {
    const [hand, finger] = FINGERS[Math.min(index, FINGERS.length - 1)]!
    return { code, row: name, hand, finger }
  })

/** Left of 1, under the left little finger; ذ on Windows. */
const BACKQUOTE: KeyPlace = { code: 'Backquote', row: 'number', hand: 'left', finger: 'little' }
const SPACE: KeyPlace = { code: 'Space', row: 'space', hand: 'right', finger: 'thumb' }

/** It types nothing, but mistakes are corrected with it. */
export const BACKSPACE_PLACE: KeyPlace = {
  code: 'Backspace',
  row: 'number',
  hand: 'right',
  finger: 'little',
}

export const KEY_PLACES: readonly KeyPlace[] = [
  BACKQUOTE,
  ...row('number', [...digitCodes, 'Minus', 'Equal']),
  ...row('top', [...letterCodes('QWERTYUIOP'), 'BracketLeft', 'BracketRight']),
  ...row('home', [...letterCodes('ASDFGHJKL'), 'Semicolon', 'Quote']),
  ...row('bottom', [...letterCodes('ZXCVBNM'), 'Comma', 'Period', 'Slash']),
  SPACE,
]

const placesByCode = new Map([...KEY_PLACES, BACKSPACE_PLACE].map((place) => [place.code, place]))

export const placeOf = (code: string): KeyPlace | undefined => placesByCode.get(code)
