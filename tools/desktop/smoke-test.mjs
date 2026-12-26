/**
 * Tries the installed app as a new learner would meet it. The Mac and Windows workflows
 * (.github/workflows/) run it after installing:
 *
 *   node tools/desktop/smoke-test.mjs <folder for the screenshots>
 *
 * It adds a learner, pastes with the Edit menu, types a key, opens «حول بَنان» from the app's menu and saves a
 * PDF, then closes the app and opens it again to see that the learner is still there. BANAN_EXE and BANAN_ARGS try another copy of the app.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron, expect } from '@playwright/test'

const pictures = resolve(process.argv[2] ?? 'smoke-test')
mkdirSync(pictures, { recursive: true })
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const NAME = 'سعاد'

/** Where the app is once installed: for the current user on Windows, for everyone on a Mac. */
function installedApp() {
  if (process.platform === 'darwin') return '/Applications/Banan.app/Contents/MacOS/Banan'
  const programs = join(process.env.LOCALAPPDATA ?? '', 'Programs')
  const folder = readdirSync(programs).find((name) => existsSync(join(programs, name, 'Banan.exe')))
  if (!folder) throw new Error(`Banan.exe was not installed in ${programs}`)
  return join(programs, folder, 'Banan.exe')
}

const start = async () => {
  const app = await _electron.launch({
    executablePath: process.env.BANAN_EXE ?? installedApp(),
    args: process.env.BANAN_ARGS?.split(' ') ?? [],
  })
  const page = await app.firstWindow()
  await page.waitForSelector('main', { timeout: 60_000 })
  return { app, page }
}
const done = (what) => console.log(`✓ ${what}`)

let { app, page } = await start()
const about = await app.evaluate(({ app }) => ({
  version: app.getVersion(),
  folder: app.getPath('userData'),
}))
expect(about.version).toBe(version)
done(`it opens, and is version ${version}`)

/** Chooses from the app's own menus. */
const choose = (find) =>
  app.evaluate(({ BrowserWindow, Menu }, { role, label }) => {
    const items = Menu.getApplicationMenu().items.flatMap(({ submenu }) => submenu?.items ?? [])
    const item = items.find((one) => (role ? one.role === role : label.includes(one.label)))
    if (!item) throw new Error(`the menus have no ${role ?? label}`)
    // the Mac runs its editing commands itself, by the name that ⌘V and its item both send
    if (role && process.platform === 'darwin') return Menu.sendActionToFirstResponder(`${role}:`)
    const window = BrowserWindow.getAllWindows()[0]
    item.click(undefined, window, window.webContents)
  }, find)

await app.evaluate(({ clipboard }, name) => clipboard.writeText(name), NAME)
await page.locator('input').first().focus()
await app.evaluate(({ app, BrowserWindow }) => {
  app.focus({ steal: true })
  BrowserWindow.getAllWindows()[0].focus()
})
await choose({ role: 'paste' })
await expect(page.locator('input').first()).toHaveValue(NAME)
done('Edit ▸ Paste pastes into a field')

await page.keyboard.press('Enter')
await expect(page.locator('.path-page')).toBeVisible()
await page.screenshot({ path: join(pictures, 'path.png') })
done('a learner is added')

await page.locator('.next-step button.primary').click()
await page.locator('.key.next').waitFor()
await expect(page.locator('.run-typed')).toHaveCount(0)
await page.keyboard.press(await page.locator('.key.next').getAttribute('data-code'))
await expect(page.locator('.run-typed')).toHaveCount(1)
await page.screenshot({ path: join(pictures, 'practice.png') })
done('a key typed is taken')

await choose({ label: ['حول بَنان', 'About Banan'] })
await expect(page.locator('.about')).toContainText(about.folder)
await page.screenshot({ path: join(pictures, 'about.png') })
await page.keyboard.press('Escape')
done('«حول بَنان» opens from the menu')

const pdf = join(tmpdir(), `banan-${Date.now()}.pdf`)
await app.evaluate(({ dialog }, filePath) => {
  dialog.showSaveDialog = async () => ({ canceled: false, filePath })
}, pdf)
expect(await page.evaluate(() => window.bananDesktop.savePdf('شهادة.pdf'))).toBe('saved')
expect(readFileSync(pdf).subarray(0, 5).toString()).toBe('%PDF-')
done('a PDF is saved')

await app.close()
expect(existsSync(join(about.folder, 'banan.sqlite')), about.folder).toBe(true)
;({ app, page } = await start())
await expect(page.locator('.app-header')).toContainText(NAME)
await app.close()
done(`the learner is still there after closing (${about.folder})`)
