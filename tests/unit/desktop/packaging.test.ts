import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { APP_NAME } from '../../../electron/strings'

const { version, build, devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'))

/** The sizes of the pictures in a Windows icon. */
function icoSizes(file: Buffer): number[] {
  const count = file.readUInt16LE(4)
  return Array.from({ length: count }, (_, index) => {
    const entry = 6 + index * 16
    const [length, at] = [file.readUInt32LE(entry + 8), file.readUInt32LE(entry + 12)]
    const png = file.subarray(at, at + length)
    expect(png.toString('latin1', 1, 4)).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(file.readUInt8(entry) || 256)
    return png.readUInt32BE(16)
  })
}

/** The size of each picture in a Mac icon, by the name of its block. */
function icnsSizes(file: Buffer): Record<string, number> {
  const sizes: Record<string, number> = {}
  expect(file.readUInt32BE(4)).toBe(file.length)
  for (let at = 8; at < file.length; at += file.readUInt32BE(at + 4)) {
    sizes[file.toString('latin1', at, at + 4)] = file.readUInt32BE(at + 8 + 16)
  }
  return sizes
}

describe('the packaged apps', () => {
  it('have an icon at every size that Windows and the Mac ask for', () => {
    expect(icoSizes(readFileSync(build.win.icon))).toEqual([16, 20, 24, 32, 40, 48, 64, 128, 256])
    expect(icnsSizes(readFileSync(build.mac.icon))).toEqual({
      ...{ ic11: 32, ic12: 64, ic07: 128, ic13: 256, ic08: 256, ic14: 512, ic09: 512, ic10: 1024 },
    })
    expect(existsSync('src/assets/favicon.png')).toBe(true)
  })

  it('keep the name by which the progress is found', () => {
    expect([APP_NAME, build.productName]).toEqual(['Banan', 'Banan'])
    expect(build.nsis.deleteAppDataOnUninstall).toBe(false)
  })

  it('ask for the macOS that their Electron needs', () => {
    // from version 44 on, Electron needs macOS 13: change both together
    expect(devDependencies.electron.split('.')[0]).toBe('45')
    expect(build.mac.minimumSystemVersion).toBe('13.0')
  })

  it('are signed on a Mac, if only on the spot: a downloaded one would not open', () => {
    expect(build.mac.identity).toBe('-')
  })

  it('are of a version that the CHANGELOG has', () => {
    expect(readFileSync('CHANGELOG.md', 'utf8')).toContain(`## ${version} (`)
  })

  it('have a download page that names each file, twice: in Arabic and in English', () => {
    const page = readFileSync(`docs/releases/${version}.md`, 'utf8')
    const files = ['-arm64.dmg', '-universal.dmg'].map((end) => `Banan-${version}${end}`)
    for (const file of [...files, `Banan-Setup-${version}-x64.exe`]) {
      expect(page.split(`\`${file}\``), file).toHaveLength(3)
    }
  })
})
