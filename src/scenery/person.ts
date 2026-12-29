/**
 * A person in a cloak and a turban, without a face, looking to the right. Standing he is 100 high, with his
 * feet at 0; the outlines are drawn for that measure. `abu-zayd.ts` puts them together.
 */
import type { Brush } from './paint'

export interface PersonColours {
  cloak: string
  /** The folds, and what is turned from the light. */
  fold: string
  /** What is under the cloak, seen at the neck and the sleeve. */
  under: string
  turban: string
  /** The face, in the shade of the turban, and the hands. */
  shade: string
  beard: string
}

export function fillShape(brush: Brush, colour: string, outline: string) {
  brush.fillStyle = colour
  brush.fill(new Path2D(outline))
}
export function strokeShape(brush: Brush, colour: string, wide: number, outline: string) {
  brush.strokeStyle = colour
  brush.lineWidth = wide
  brush.lineCap = 'round'
  brush.lineJoin = 'round'
  brush.stroke(new Path2D(outline))
}

/** Paints with a place of his as the middle, turned about it. */
export function turned(
  brush: Brush,
  [x, y]: readonly [number, number],
  angle: number,
  paint: () => void,
) {
  brush.save()
  brush.translate(x, y)
  brush.rotate(angle)
  paint()
  brush.restore()
}

const BEARDS = {
  short: 'M-1.2 1.5 C-1 6 1.5 9 4 8.6 C6 8 6 4 5.4 1.6 C3.5 3.6 1 3.6 -1.2 1.5Z',
  long: 'M-1.8 1 C-2 7 1 14.5 4.4 14.6 C7 13 6.6 5 5.4 1.4 C3.5 3.6 1 3.6 -1.8 1Z',
  thick: 'M-3 0 C-5.5 6 -3 13 1 15.6 Q4.6 17.6 7.6 14 C9.6 10 7.6 4 5.6 1.2 C3.5 3.4 0 3 -3 0Z',
  none: '',
}
export type Beard = keyof typeof BEARDS

/** The head, about its middle. A ragged turban is wound loosely, and its end hangs in front of the ear. */
export function paintHead(
  brush: Brush,
  { fold, turban, shade, beard: hair }: PersonColours,
  { beard, isRagged, wind }: { beard: Beard; isRagged?: boolean; wind: number },
) {
  turned(brush, [-4.5, -3], wind * 0.1, () =>
    fillShape(brush, turban, 'M-1 -2 C-5 2 -6 9 -5.4 17 L-1.6 16 C-2 9 0 4 2.4 0Z'),
  )
  fillShape(brush, shade, 'M-4.4 -2 C-4.6 4 -2.4 7 1 7 C4.4 7 5.6 3 5.4 -2Z')
  if (beard !== 'none') fillShape(brush, hair, BEARDS[beard])
  fillShape(
    brush,
    turban,
    'M-7.4 -2.4 C-9 -8 -5 -12.4 0.6 -12.2 C6.4 -12 9 -8 7.6 -3.4 C4 -1.4 -2 -0.4 -7.4 -2.4Z',
  )
  strokeShape(brush, fold, 0.7, 'M-7.6 -4 C-3 -4 3 -6.4 6.6 -9.6 M-7 -7.4 C-3 -7 1 -9 3 -12')
  if (isRagged) {
    strokeShape(brush, fold, 0.7, 'M-3 -11.4 C1 -9 5 -6 7.6 -5.4')
    fillShape(brush, turban, 'M-2 -11 L-4.6 -14.6 L0.4 -12.6Z')
  }
}

/** An arm in its wide sleeve from the shoulder, along to the right; the hand is at its end, `long` away. */
export function paintArm(
  brush: Brush,
  { cloak, fold, under, shade }: PersonColours,
  { long, isPointing }: { long: number; isPointing?: boolean },
) {
  const cuff = long - 4
  fillShape(
    brush,
    shade,
    `M${cuff - 2} -1.4 L${long} -1.6 Q${long + 2.6} -0.4 ${long + 1} 1.4 L${cuff - 2} 1.8Z`,
  )
  if (isPointing) strokeShape(brush, shade, 1.3, `M${long} -0.6 L${long + 5} -1.6`)
  fillShape(brush, under, `M${cuff - 6} -2.6 L${cuff + 1} -2.4 L${cuff + 1} 2.6 L${cuff - 6} 3Z`)
  fillShape(
    brush,
    cloak,
    `M-3 -3.6 C4 -4.6 ${cuff - 8} -3.8 ${cuff - 1} -3.4 L${cuff - 1.6} 8 C${cuff - 8} 6 4 7 -3 5Z`,
  )
  strokeShape(brush, fold, 0.7, `M0 3 C6 5 ${cuff - 8} 4 ${cuff - 2} 5.4`)
}

export function paintStandingBody(brush: Brush, { cloak, fold, under, shade }: PersonColours) {
  fillShape(
    brush,
    shade,
    'M-6 -1.6 L4 -1.6 Q7 -0.6 5 0.6 L-6 0.6Z M2 -2 L12 -2 Q15.4 -1 13 0.4 L2 0.4Z',
  )
  fillShape(
    brush,
    cloak,
    'M-7 -83 C-11.6 -68 -9.6 -30 -13.6 -2 Q0 1.4 13 -2 C11 -30 11.6 -62 7.4 -83 Q0 -87.4 -7 -83Z',
  )
  // the under-garment, where the cloak is open in front
  fillShape(brush, under, 'M3 -85 C6 -60 5 -30 6.6 -1.2 L10.6 -1.6 C9 -30 9.6 -60 6.6 -83.6Z')
  fillShape(brush, fold, 'M-7 -83 C-11.6 -68 -9.6 -30 -13.6 -2 L-8.6 -1 C-6 -30 -7.6 -60 -4 -80Z')
  strokeShape(brush, fold, 0.8, 'M-2 -60 C-2.6 -40 -2 -20 -3.6 -2 M2 -46 C1.6 -30 2.6 -16 1.8 -1')
}

/** On the ground, his legs folded under the cloak. */
export function paintSeatedBody(brush: Brush, { cloak, fold, under }: PersonColours) {
  fillShape(
    brush,
    cloak,
    'M-9 -46 C-16 -37 -16 -20 -23 -9 Q-29 0 -18 1 L23 1 Q32 0 27 -8 C20 -14 14 -18 12 -26 C13 -36 10 -43 7 -46 Q-1 -50 -9 -46Z',
  )
  fillShape(brush, under, 'M2 -48 C6 -38 6 -28 5 -19 L9.6 -18 C11 -30 10 -40 6.4 -46.6Z')
  fillShape(brush, fold, 'M-9 -46 C-16 -37 -16 -20 -23 -9 Q-27 -3 -23 0 C-16 -8 -12 -26 -6 -44Z')
  fillShape(
    brush,
    fold,
    'M-18 1 C-8 -4 12 -5 26 -9 C20 -13 14 -15 11 -17 C4 -12 -10 -9 -21 -4 Q-22 0 -18 1Z',
  )
  fillShape(brush, cloak, 'M-14 1 C-4 -3 14 -3 27 -7 Q31 0 23 1Z')
}
