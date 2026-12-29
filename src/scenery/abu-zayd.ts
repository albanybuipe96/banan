/**
 * Abū Zayd al-Sarūjī, whom al-Ḥārith meets in every maqāmah as someone else. In each city he is as
 * al-Ḥarīrī describes him there (docs/GAMES.md has the words), large on the nearest ground at the left.
 */
import type { CityId } from '@/domain/games/cities'
import { glow, pointedArch, type Brush, type Size } from './paint'
import {
  fillShape,
  paintArm,
  paintHead,
  paintSeatedBody,
  paintStandingBody,
  strokeShape,
  turned,
  type PersonColours,
} from './person'

const person = (
  [cloak, fold, under]: readonly [string, string, string],
  [turban, shade, beard]: readonly [string, string, string],
): PersonColours => ({ cloak, fold, under, turban, shade, beard })

/** A slow movement to and fro, from -1 to 1. */
const sway = (time: number, seconds: number, from = 0) =>
  Math.sin((time / 1000 / seconds + from) * Math.PI * 2)

/** Rough stitches where a cloak has been mended. */
function paintPatch(brush: Brush, colour: string, x: number, y: number, size: number) {
  fillShape(
    brush,
    colour,
    `M${x} ${y} l${size} ${-size * 0.2} l${size * 0.1} ${size} l${-size} ${size * 0.1}Z`,
  )
}

/** «عليه أهبة السياحة»: a thin man in wool, with the staff and the water skin of those who wander to worship. */
function paintPreacher(brush: Brush, time: number) {
  const colours = person(['#8f7a63', '#5f4c3e', '#c9b596'], ['#d9cbb0', '#4c3528', '#b9b2a6'])
  strokeShape(brush, '#a9835a', 1.7, 'M-17 -73 C-18 -50 -18.6 -20 -19 0')
  turned(brush, [-1, 0], sway(time, 5) * 0.012, () => {
    brush.save()
    brush.scale(0.94, 1)
    paintStandingBody(brush, colours)
    brush.restore()
    // the water skin on its strap
    strokeShape(brush, '#3f2a20', 1.1, 'M6 -80 C2 -66 -4 -54 -8 -46')
    fillShape(brush, '#6b4530', 'M-10 -48 C-15 -42 -14 -32 -8 -31 C-2 -31 -2 -41 -6 -48Z')
    strokeShape(brush, '#a9835a', 0.8, 'M-10 -46 L-5.6 -46')
    turned(brush, [-5, -76], 2.2, () => paintArm(brush, colours, { long: 19 }))
    turned(brush, [2, -92], sway(time, 5, 0.1) * 0.05, () =>
      paintHead(brush, colours, { beard: 'long', wind: sway(time, 3) }),
    )
    // he raises it as he warns them
    turned(brush, [5, -77], -0.62 + sway(time, 2.6) * 0.16, () =>
      paintArm(brush, colours, { long: 27, isPointing: true }),
    )
  })
}

/** «ذو لحية كثّة وهيئة رثّة»: in the house of books, with his thick beard and mended cloak. */
function paintReader(brush: Brush, time: number) {
  const colours = person(['#7f8a72', '#535e4c', '#d8c9a4'], ['#c8b48a', '#4a3528', '#3a3029'])
  // the books beside him, lying as they were kept
  for (const [i, [colour, wide, shift]] of (
    [
      ['#6e2f33', 25, 0],
      ['#2f5a55', 22, 2],
      ['#a37b3c', 23, -1],
      ['#43385c', 18, 3],
    ] as const
  ).entries()) {
    const y = -i * 4.6
    fillShape(brush, '#efe3c4', `M${-54 + shift} ${y} h${wide} v-4 h${-wide}Z`)
    fillShape(
      brush,
      colour,
      `M${-55 + shift} ${y} h${wide} v-1.1 h${-wide}Z m0 -3.4 h${wide} v-1.1 h${-wide}Z`,
    )
    fillShape(brush, colour, `M${-55 + shift} ${y} h2 v-4.5 h-2Z`)
  }
  paintSeatedBody(brush, colours)
  paintPatch(brush, '#a08d5e', -12, -26, 6)
  paintPatch(brush, '#6a5a72', 10, -9, 5)
  // a book open on its stand
  strokeShape(brush, '#7a5230', 1.6, 'M36 0 L52 -13 M52 0 L36 -13')
  fillShape(brush, '#f3e8cb', 'M44 -13 C40 -17 34 -17 31 -15 L32 -12 C36 -13 41 -13 44 -10Z')
  fillShape(brush, '#e2d3ac', 'M44 -13 C48 -17 54 -17 57 -15 L56 -12 C52 -13 47 -13 44 -10Z')
  turned(brush, [4, -56], 0.1 + sway(time, 6) * 0.05, () =>
    paintHead(brush, colours, { beard: 'thick', isRagged: true, wind: sway(time, 4) * 0.4 }),
  )
  turned(brush, [3, -40], 0.42 + sway(time, 3.4) * 0.12, () =>
    paintArm(brush, colours, { long: 27 }),
  )
}

/** «وعليهما بُردان رثّان»: he and his son, talking after a night's travel. */
function paintWithHisSon(brush: Brush, time: number) {
  const father = person(['#a3684a', '#6f4334', '#e0cfa8'], ['#d8c39a', '#4a3226', '#9d968c'])
  const son = person(['#6f7f86', '#4a585f', '#d9c9a6'], ['#c9a868', '#5a3c2b', '#2a201b'])
  brush.save()
  brush.translate(-24, 0)
  paintSeatedBody(brush, father)
  strokeShape(brush, '#e0b070', 1, 'M-14 -30 C-8 -28 4 -28 12 -30 M-16 -25 C-8 -23 4 -23 12 -25')
  paintPatch(brush, '#7a6b58', -14, -18, 6)
  turned(brush, [3, -55], sway(time, 5) * 0.06, () =>
    paintHead(brush, father, { beard: 'long', isRagged: true, wind: sway(time, 3) * 0.7 }),
  )
  turned(brush, [4, -40], 0.1 + sway(time, 2.8) * 0.2, () => paintArm(brush, father, { long: 23 }))
  brush.restore()
  brush.save()
  brush.translate(34, 0)
  brush.scale(-0.84, 0.84)
  paintSeatedBody(brush, son)
  strokeShape(brush, '#a9bcc0', 1, 'M-14 -30 C-8 -28 4 -28 12 -30')
  paintPatch(brush, '#8d7a55', 9, -10, 6)
  // he nods at what he is told
  turned(brush, [3, -55], 0.08 + Math.max(sway(time, 2.8, 0.4), 0) * 0.12, () =>
    paintHead(brush, son, { beard: 'none', wind: sway(time, 3.3) * 0.7 }),
  )
  turned(brush, [3, -39], 0.75, () => paintArm(brush, son, { long: 21 }))
  brush.restore()
}

/** «شَعِثًا مُغبرّا … مُحقَوقِفًا مُصفرّا»: bent and dusty from travel, at a door by night. */
function paintGuest(brush: Brush, time: number) {
  const colours = person(['#9c9484', '#625e5c', '#c4b48f'], ['#b8ab90', '#4a3a30', '#c2bcb0'])
  // the wall, and the light within
  fillShape(
    brush,
    '#26344a',
    'M20 1 L20 -99 L27 -99 L27 -104 L35 -104 L35 -99 L46 -99 L46 -104 L54 -104 L54 -99 L64 -99 L64 -104 L72 -104 L72 1Z',
  )
  brush.fillStyle = '#1a2536'
  pointedArch(brush, 47, 1, 37, 100)
  brush.fill()
  const light = 0.85 + sway(time, 1.7) * 0.06 + sway(time, 0.61) * 0.04
  brush.save()
  brush.globalAlpha *= light
  brush.fillStyle = '#e7a850'
  pointedArch(brush, 47, 1, 30, 93)
  brush.fill()
  glow(brush, 54, -44, 62, 'rgb(255 190 100 / 42%)', 'rgb(255 190 100 / 0%)')
  brush.restore()
  // the door, open a little
  fillShape(brush, '#5a3a26', 'M32 1 L32 -52 C35 -80 43 -90 50 -89 L50 1Z')
  strokeShape(brush, '#3b2519', 1, 'M38 0 L38 -74 M44 0 L44 -85 M32 -24 L50 -24 M34 -66 L50 -66')
  const breath = sway(time, 3.6) * 0.012
  turned(brush, [-4, 0], breath, () => {
    fillShape(
      brush,
      '#4a3a30',
      'M-12 -1.6 L-2 -1.6 Q1 -0.6 -1 0.6 L-12 0.6Z M-2 -2 L7 -2 Q10 -1 8 0.4 L-2 0.4Z',
    )
    fillShape(
      brush,
      colours.cloak,
      'M9 -72 C-6 -70 -16 -54 -15 -38 C-16 -20 -17 -9 -18 -2 Q-4 1.4 7 -2 C8 -20 9 -34 13 -46 C18 -54 20 -62 18 -68 Q14 -73 9 -72Z',
    )
    fillShape(
      brush,
      colours.fold,
      'M9 -72 C-6 -70 -16 -54 -15 -38 C-16 -20 -17 -9 -18 -2 L-12 -0.8 C-10 -20 -11 -36 -8 -48 C-4 -60 2 -66 9 -72Z',
    )
    strokeShape(brush, colours.fold, 0.8, 'M-4 -40 C-5 -26 -5 -12 -6 -1 M3 -40 C2 -26 2 -12 1 -1')
    paintPatch(brush, '#7b6d58', -9, -30, 6)
    paintPatch(brush, '#5e6672', 0, -16, 5)
    // his bag, which is empty
    strokeShape(brush, '#3f2d22', 1, 'M14 -66 C6 -58 -4 -50 -9 -44')
    fillShape(brush, '#6a4c35', 'M-13 -45 C-16 -38 -14 -33 -10 -32 C-6 -33 -5 -40 -7 -45Z')
    turned(brush, [22, -74], 0.28 + breath * 3, () =>
      paintHead(brush, colours, { beard: 'long', isRagged: true, wind: sway(time, 4) * 0.6 }),
    )
    strokeShape(brush, '#8a6a4a', 1.7, 'M22 -52 L23 0')
    turned(brush, [10, -62], 0.62, () => paintArm(brush, colours, { long: 16 }))
    // two knocks, and he waits
    const beat = (time / 1000) % 4
    const knock = beat < 0.7 ? Math.max(Math.sin((beat / 0.35) * Math.PI * 2), 0) : 0
    turned(brush, [14, -65], -0.1 - knock * 0.16, () => paintArm(brush, colours, { long: 27 }))
  })
}

/** «كهلٌ جالسٌ في الحاشية»: of middle age, at the edge of the gathering, giving out his letter to be written. */
function paintScribe(brush: Brush, time: number) {
  const colours = person(['#3f6a66', '#274643', '#ead9b2'], ['#efe6d2', '#4d3527', '#5b4a40'])
  // the carpet
  fillShape(brush, '#7a2f35', 'M-44 3 L62 3 L56 -4 L-38 -4Z')
  strokeShape(brush, '#d9a95a', 0.9, 'M-40 1.4 L58 1.4 M-36 -2.6 L54 -2.6')
  paintSeatedBody(brush, colours)
  strokeShape(brush, '#d9a95a', 1, 'M3.6 -47.6 C7.6 -38 7.4 -28 6.6 -19')
  // the inkwell, the pen in it, and the sheet
  fillShape(brush, '#f5ebd0', 'M33 0 L54 0 L50 -5 L36 -5Z')
  strokeShape(brush, '#5b4636', 0.6, 'M38 -3.6 L49 -3.6 M37 -2.2 L50.4 -2.2')
  strokeShape(brush, '#d9b36c', 1, 'M29 -4 L34 -15')
  fillShape(brush, '#c08a3e', 'M25.6 0 L32.6 0 L31.6 -5 L26.6 -5Z')
  turned(brush, [3, -56], -0.06 + sway(time, 6) * 0.05, () =>
    paintHead(brush, colours, { beard: 'short', wind: sway(time, 4) * 0.4 }),
  )
  turned(brush, [4, -41], -0.34 + sway(time, 2.4) * 0.14, () =>
    paintArm(brush, colours, { long: 25, isPointing: true }),
  )
}

/** How he is in each city; in al-Baṣrah, where the road begins, al-Ḥārith hasn't met him yet. */
export const GUISES: Readonly<Record<CityId, ((brush: Brush, time: number) => void) | null>> = {
  basrah: null,
  sanaa: paintPreacher,
  hulwan: paintReader,
  dimyat: paintWithHisSon,
  kufah: paintGuest,
  maraghah: paintScribe,
}

/** Where he is, as shares of the window: beside the keyboard, and in front of all else. */
const PLACE = { x: 0.093, y: 0.945, size: 0.19 }

/** @param shown how much of him is seen, from 0 to 1: he is there when al-Ḥārith comes. */
export function showAbuZayd(brush: Brush, size: Size, city: CityId, time: number, shown: number) {
  const paint = GUISES[city]
  if (!paint || shown <= 0) return
  const measure = Math.min(size.height * PLACE.size, size.width * 0.12) / 100
  brush.save()
  brush.globalAlpha *= shown
  brush.translate(size.width * PLACE.x, size.height * PLACE.y)
  brush.scale(measure, measure)
  paint(brush, time)
  brush.restore()
}
