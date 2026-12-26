// Renders the pictures of the typing hands into src/assets/hands: one for each key, for each
// Shift, for Backspace, and for each hand at rest. Run `node tools/hands/render.mjs` after changing
// hand.c (or `node tools/hands/render.mjs right-KeyJ` for one picture); it
// needs gcc and Python with Pillow. The app itself needs neither: the pictures are committed.
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'

const PIXELS_TO_A_KEY = 104
const QUALITY = 84
const FINGERS = ['little', 'ring', 'middle', 'index', 'thumb']

/** Wide keys are met at their near side, this far from their middle. */
const NEAR_SIDE = { Backspace: -0.45, ShiftLeft: 0.6, ShiftRight: -0.8 }

const root = resolve(import.meta.dirname, '../..')
const into = join(root, 'src/assets/hands')
const work = mkdtempSync(join(tmpdir(), 'hands-'))

const vite = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true },
})
const { BACKSPACE_PLACE, KEY_PLACES } = await vite.ssrLoadModule(
  '/src/domain/layouts/key-places.ts',
)
const { KEY_CENTRES } = await vite.ssrLoadModule('/src/domain/keyboard/key-rows.ts')
const { PICTURE } = await vite.ssrLoadModule('/src/domain/keyboard/hands.ts')
await vite.close()

const line = (hand, at, finger) => {
  const { x: middle, y } = KEY_CENTRES.mac.get(at) ?? { x: 0, y: 0 }
  const x = middle + (NEAR_SIDE[at] ?? 0)
  const number = finger ? FINGERS.indexOf(finger) : -1
  return `${join(work, `${hand}-${at}.pam`)} ${hand === 'left' ? 0 : 1} ${number} ${x} ${y}`
}
const lines = [
  line('left', 'rest'),
  line('right', 'rest'),
  line('left', 'ShiftLeft', 'little'),
  line('right', 'ShiftRight', 'little'),
  ...[...KEY_PLACES, BACKSPACE_PLACE].map(({ hand, code, finger }) => line(hand, code, finger)),
].filter((one) => !process.argv[2] || one.includes(`/${process.argv[2]}.pam `))

const program = join(work, 'hand')
const source = join(import.meta.dirname, 'hand.c')
execFileSync('gcc', ['-O3', '-march=native', '-ffast-math', '-o', program, source, '-lm'])

const { left, top, width, height } = PICTURE
const view = [PIXELS_TO_A_KEY, left.left, top, width, height].map(String)
const workers = availableParallelism()
await Promise.all(
  Array.from({ length: workers }, (_, worker) => {
    const child = spawn(program, view, { stdio: ['pipe', 'inherit', 'inherit'] })
    child.stdin.end(lines.filter((_, i) => i % workers === worker).join('\n'))
    return new Promise((done, fail) => child.on('exit', (code) => (code ? fail(code) : done())))
  }),
)

mkdirSync(into, { recursive: true })
const convert = `
import sys, pathlib
from PIL import Image
for file in pathlib.Path(sys.argv[1]).glob('*.pam'):
    head, pixels = file.read_bytes().split(b'ENDHDR\\n', 1)
    size = [int(line.split()[1]) for line in head.split(b'\\n')[1:3]]
    picture = Image.frombytes('RGBA', size, pixels)
    picture.save(f'{sys.argv[2]}/{file.stem}.webp', quality=int(sys.argv[3]), method=6)
`
execFileSync('python3', ['-I', '-c', convert, work, into, String(QUALITY)], { stdio: 'inherit' })
rmSync(work, { recursive: true })
console.log(`${lines.length} pictures`)
