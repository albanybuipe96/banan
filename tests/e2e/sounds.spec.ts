import { expect, test, type Page } from '@playwright/test'
import { openAsLearner, openPart, pressNext } from './support'

interface Listening {
  /** How loud each key's sound was asked to be. */
  heard: number[]
  player: HTMLAudioElement
}

/** Notes what the page plays: Web Audio for the keys, one <audio> for the music. */
test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    const listening = window as unknown as Listening
    listening.heard = []
    const { connect } = AudioNode.prototype
    AudioNode.prototype.connect = function (this: AudioNode, ...to: unknown[]) {
      if (this instanceof GainNode) listening.heard.push(this.gain.value)
      return (connect as (...to: unknown[]) => AudioNode).apply(this, to)
    } as typeof connect
    // not `userActivation`: Chrome may carry that over a reload
    let isTouched = false
    for (const gesture of ['pointerdown', 'keydown']) {
      addEventListener(gesture, () => (isTouched = true), { capture: true })
    }
    const RealAudio = window.Audio
    window.Audio = function () {
      const player = new RealAudio()
      const play = player.play.bind(player)
      // Chrome refuses only on sites it doesn't know yet; here it always does until a click or key
      player.play = () => (isTouched ? play() : Promise.reject(new Error('refused')))
      return (listening.player = player)
    } as unknown as typeof Audio
  }),
)

/** A tone as a WAV file, so that no one's music is needed here. */
function tone(name: string, seconds: number, height = 0.5) {
  const rate = 8000
  const samples = Buffer.alloc(seconds * rate * 2)
  for (let i = 0; i < seconds * rate; i++) {
    samples.writeInt16LE(Math.round(Math.sin(i / 3) * height * 32767), i * 2)
  }
  const head = Buffer.alloc(44)
  head.write('RIFF')
  head.writeUInt32LE(36 + samples.length, 4)
  head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20)
  head.writeUInt16LE(1, 22)
  head.writeUInt32LE(rate, 24)
  head.writeUInt32LE(rate * 2, 28)
  head.writeUInt16LE(2, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(samples.length, 40)
  return { name, mimeType: 'audio/wav', buffer: Buffer.concat([head, samples]) }
}

const heard = (page: Page) => page.evaluate(() => (window as unknown as Listening).heard)
const playing = (page: Page) =>
  page.evaluate(() => {
    const { player } = window as unknown as Listening
    return { isPlaying: !player.paused, volume: Number(player.volume.toFixed(3)) }
  })
const openSounds = (page: Page) => page.getByRole('button', { name: 'الأصوات' }).click()

test('the keys are heard, as chosen and as loud as chosen', async ({ page }) => {
  await openAsLearner(page)
  await openPart(page, 1, 0)
  await pressNext(page)
  // down, and up again
  expect((await heard(page)).map((gain) => gain.toFixed(2))).toEqual(['0.49', '0.49'])
  await openSounds(page)
  await page.getByRole('radio', { name: 'آلة كاتبة' }).click()
  // it is heard when it is chosen
  await expect.poll(async () => (await heard(page)).length).toBe(10)
  await page.getByRole('slider', { name: 'علوّ صوت الـمفاتيح' }).fill('100')
  await expect.poll(async () => (await heard(page)).at(-1)).toBe(1)
  await page.keyboard.press('Escape')
  await page.reload()
  await openPart(page, 1, 0)
  await pressNext(page)
  expect(await heard(page)).toEqual([1, 1])
  // not while it is paused
  await page.getByRole('button', { name: 'إيقاف مؤقت' }).click()
  await page.keyboard.press('KeyF')
  expect(await heard(page)).toHaveLength(2)
  await openSounds(page)
  await page.getByRole('radio', { name: 'بلا صوت' }).click()
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  await pressNext(page)
  expect(await heard(page)).toHaveLength(2)
})

test("the learner's own music plays behind every page, and stays after a restart", async ({
  page,
}) => {
  await openAsLearner(page)
  await openSounds(page)
  await page
    .locator('input[type=file]')
    .setInputFiles([
      tone('one_two.wav', 1, 0.02),
      tone('ثانٍ.wav', 60),
      { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not music') },
    ])
  const tracks = page.locator('.track')
  await expect(tracks).toHaveText([/one two/, /ثانٍ/])
  await expect(page.getByRole('alert')).toContainText('notes')
  // the first ends, and the second, louder, is brought down
  await expect(tracks.nth(1)).toHaveAttribute('aria-current', 'true')
  await expect.poll(() => playing(page)).toEqual({ isPlaying: true, volume: 0.071 })
  await page.getByRole('slider', { name: 'علوّ الـخلفية' }).fill('100')
  expect((await playing(page)).volume).toBe(0.283)
  await page.keyboard.press('Escape')
  await openPart(page, 1, 0)
  expect((await playing(page)).isPlaying).toBe(true)

  // after a restart it waits, as a browser demands, for the first click
  await page.reload()
  await page.waitForFunction(() => (window as unknown as Listening).player.readyState > 2)
  expect((await playing(page)).isPlaying).toBe(false)
  await page.mouse.click(5, 5)
  await expect.poll(async () => (await playing(page)).isPlaying).toBe(true)
  await openSounds(page)
  await page.getByRole('switch', { name: 'تشغيل الـخلفية' }).click()
  expect((await playing(page)).isPlaying).toBe(false)
  await page.getByRole('button', { name: 'إزالة one two' }).click()
  await expect(tracks).toHaveCount(1)
  await page.reload()
  await openSounds(page)
  await expect(tracks).toHaveCount(1)
  await expect(tracks).toHaveAttribute('aria-current', 'false')
  await tracks.click()
  await expect.poll(async () => (await playing(page)).isPlaying).toBe(true)
})
