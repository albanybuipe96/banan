/**
 * Draws the app's icon and writes every file made from it:
 *
 *   assets/icon.icns         the Mac app
 *   assets/icon.ico          the Windows app and its installer
 *   assets/icon-1024.png     the same picture, to look at or to use elsewhere
 *   src/assets/banan-icon.png  «حول بَنان»
 *   src/assets/favicon.png   the browser's tab, for the web version
 *
 * «بَنان» is the fingertips: a key of the keyboard bears the print of one, whose green and gold ridges meet
 * as the halves of the institute's book do. The book stands at its heart, with the dot of «ب» under it. The
 * book is the logo itself (src/assets/logo/isnad-logo.ts), in its own colours.
 * The small sizes have plainer drawings, with fewer ridges and a larger book.
 *
 *   node tools/icon/render.mjs        (CHROME_PATH=/path/to/chrome for a local Chrome)
 */
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import * as logo from '../../src/assets/logo/isnad-logo.ts'

const GOLD = '#c9a45a'
/** Where the book is in the logo's own drawing, and how wide. */
const BOOK = { x: 768, y: 533, width: 1026 }

const fade = (id, ...stops) =>
  `<linearGradient id="${id}" x2="0" y2="1">${stops
    .map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`)
    .join('')}</linearGradient>`

const shadow = (id, dy, blur, opacity) =>
  `<filter id="${id}" x="-25%" y="-25%" width="150%" height="160%">
    <feDropShadow dy="${dy}" stdDeviation="${blur}" flood-color="#04150f" flood-opacity="${opacity}"/>
  </filter>`

const DEFS = `<defs>
  ${fade('ground', [0, '#1f5a47'], [1, '#0c2f25'])}
  ${fade('top', [0, '#fffdf6'], [1, '#f6eedb'])}
  ${fade('side', [0, '#efe5cc'], [0.75, '#d9c79d'], [1, '#b99a5b'])}
  ${shadow('under-icon', 12, 14, 0.35)}
  ${shadow('under-key', 22, 20, 0.55)}
  <clipPath id="edge"><rect x="100" y="100" width="824" height="824" rx="185"/></clipPath>
</defs>`

function book(x, y, width) {
  const scale = width / BOOK.width
  return `<g fill-rule="evenodd"
    transform="translate(${x - BOOK.x * scale} ${y - BOOK.y * scale}) scale(${scale})">
    <path d="${logo.LOGO_GREEN_SHAPE}" fill="${logo.LOGO_GREEN}"/>
    <path d="${logo.LOGO_GOLD_SHAPE}" fill="${logo.LOGO_GOLD}"/>
  </g>`
}

/**
 * One ridge of the print: an arch with straight ends, green from the left and gold from the right. They
 * meet at an angle, counted in degrees from the right, with a gap between their round ends.
 */
function ridge({ radius, rise, y, left, right, meet, width }) {
  const gap = ((width + 22) / radius / 2) * (180 / Math.PI)
  const at = (degrees) => {
    const angle = (degrees * Math.PI) / 180
    return `${512 + radius * Math.cos(angle)} ${y - rise * Math.sin(angle)}`
  }
  const half = (side, foot, turn, end, colour) =>
    `<path d="M${512 + side} ${foot}V${y}A${radius} ${rise} 0 0 ${turn} ${at(end)}" stroke="${colour}"/>`
  return `<g fill="none" stroke-width="${width}" stroke-linecap="round">
    ${half(-radius, left, 1, meet + gap, logo.LOGO_GREEN)}
    ${half(radius, right, 0, meet - gap, logo.LOGO_GOLD)}
  </g>`
}

/** The dot of «ب», as a reed pen makes it. */
const dot = (y, half) =>
  `<path d="M512 ${y - half}L${512 + half} ${y}L512 ${y + half}L${512 - half} ${y}Z" fill="${logo.LOGO_GOLD}"
    stroke="${logo.LOGO_GOLD}" stroke-width="9" stroke-linejoin="round"/>`

function stars() {
  const square = '<rect x="-21" y="-21" width="42" height="42"'
  const places = Array.from({ length: 64 }, (_, i) => [
    144.5 + (i % 8) * 105,
    144.5 + (i >> 3) * 105,
  ])
  return `<g clip-path="url(#edge)" fill="none" stroke="${GOLD}" stroke-opacity=".28" stroke-width="3">
    ${places
      .map(
        ([x, y]) =>
          `<g transform="translate(${x} ${y})">${square}/>${square} transform="rotate(45)"/></g>`,
      )
      .join('')}
  </g>`
}

function key({ x, y, width, height, round, rim }) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${round}"
      fill="url(#side)" filter="url(#under-key)"/>
    <rect x="${x + rim}" y="${y + rim * 0.55}" width="${width - 2 * rim}" height="${height - rim * 2.1}"
      rx="${round * 0.82}" fill="url(#top)" stroke="#fff" stroke-width="4"/>`
}

// Apple's grid: a rounded square of 824 in a picture of 1024
const ground = (filter = '') =>
  `<rect x="100" y="100" width="824" height="824" rx="185" fill="url(#ground)" ${filter}/>`

const LARGE = `${stars()}
  ${key({ x: 178, y: 168, width: 668, height: 684, round: 132, rim: 32 })}
  <g transform="translate(0 26)">
    ${ridge({ radius: 243, rise: 261, y: 487, left: 605, right: 566, meet: 60, width: 30 })}
    ${ridge({ radius: 185, rise: 200, y: 487, left: 540, right: 599, meet: 120, width: 30 })}
    ${book(512, 513, 288)}
    ${dot(673, 27)}
  </g>`
const SMALL = `${key({ x: 150, y: 142, width: 724, height: 740, round: 142, rim: 24 })}
  ${ridge({ radius: 276, rise: 292, y: 520, left: 690, right: 640, meet: 62, width: 46 })}
  ${book(512, 540, 400)}
  ${dot(752, 38)}`
const TINY = `${key({ x: 144, y: 136, width: 736, height: 752, round: 144, rim: 20 })}
  ${ridge({ radius: 290, rise: 290, y: 510, left: 600, right: 600, meet: 90, width: 68 })}
  ${book(512, 610, 440)}`
const drawingFor = (pixels) => (pixels < 32 ? TINY : pixels <= 64 ? SMALL : LARGE)

/** A Mac's icon stands in its margins with a shadow under it; elsewhere it fills the picture. */
const picture = (drawing, mac) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mac ? '0 0 1024 1024' : '100 100 824 824'}">
    ${DEFS}${ground(mac ? 'filter="url(#under-icon)"' : '')}${drawing}
  </svg>`

/** Windows: a directory of PNG pictures. */
function ico(pictures) {
  const head = Buffer.alloc(6 + pictures.length * 16)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(pictures.length, 4)
  let at = head.length
  pictures.forEach(({ size, png }, index) => {
    const entry = 6 + index * 16
    head.writeUInt8(size % 256, entry) // 256 is written as 0
    head.writeUInt8(size % 256, entry + 1)
    head.writeUInt16LE(1, entry + 4)
    head.writeUInt16LE(32, entry + 6)
    head.writeUInt32LE(png.length, entry + 8)
    head.writeUInt32LE(at, entry + 12)
    at += png.length
  })
  return Buffer.concat([head, ...pictures.map(({ png }) => png)])
}

/** The Mac: blocks of a name, a length and a PNG picture. */
function icns(blocks) {
  const block = (name, data) => {
    const head = Buffer.alloc(8)
    head.write(name, 'latin1')
    head.writeUInt32BE(data.length + 8, 4)
    return Buffer.concat([head, data])
  }
  return block('icns', Buffer.concat(blocks.map(([name, png]) => block(name, png))))
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
const page = await browser.newPage()

async function png(size, mac, drawing = drawingFor(size)) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<body style="margin:0"><style>svg{display:block;width:100vw}</style>
    ${picture(drawing, mac)}</body>`)
  return page.screenshot({ omitBackground: true })
}

const windows = []
for (const size of [16, 20, 24, 32, 40, 48, 64, 128, 256]) {
  windows.push({ size, png: await png(size, false) })
}
writeFileSync('assets/icon.ico', ico(windows))

const mac = []
// each size, and the doubled pictures that Retina screens take (ic11: 16, ic12: 32, ic13: 128 …)
for (const [name, size] of [
  ['ic11', 32],
  ['ic12', 64],
  ['ic07', 128],
  ['ic13', 256],
  ['ic08', 256],
  ['ic14', 512],
  ['ic09', 512],
  ['ic10', 1024],
]) {
  mac.push([name, await png(size, true)])
}
writeFileSync('assets/icon.icns', icns(mac))
writeFileSync('assets/icon-1024.png', mac.at(-1)[1])
writeFileSync('src/assets/banan-icon.png', await png(224, false))
writeFileSync('src/assets/favicon.png', await png(64, false, SMALL))
await browser.close()
