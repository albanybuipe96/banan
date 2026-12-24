/**
 * The database's file on disk: `banan.sqlite` in the app's data folder
 *   Mac:     ~/Library/Application Support/Banan/
 *   Windows: %APPDATA%\Banan\
 *
 * sql.js keeps the whole database in memory. After each save the file is written again, a
 * quarter of a second later, so a burst of saves is written once. Writing goes to a temporary
 * file that then replaces the old one, so a crash mid-write never leaves a half-written file.
 *
 * Safety copies next to it:
 *   banan.previous-session.sqlite   the file as it was when the app last started
 *   Daily copies/banan-<date>.sqlite one a day, the last 14 kept
 *   banan.unreadable-<time>.sqlite   a file that could not be opened (a new one is started)
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import type { SqlJsStatic } from 'sql.js'
import { SqliteConnection } from './sqlite-connection'

export const DATABASE_FILE_NAME = 'banan.sqlite'
const PREVIOUS_SESSION = 'banan.previous-session.sqlite'
const DAILY_FOLDER = 'Daily copies'
const DAILY_COPIES_KEPT = 14
const WRITE_DELAY_MS = 250

export interface DatabaseFile {
  connection: SqliteConnection
  path: string
  /** Where an unreadable file was moved (the user is told), or null. */
  unreadableFileMovedTo: string | null
  writeNow(): void
}

/** Best effort: a missing safety copy must never stop the app from starting. */
function tryTo(work: () => void): void {
  try {
    work()
  } catch {
    // e.g. the disk is full; the database itself is still fine
  }
}

/** Keeps one copy a day of the file, and only the latest DAILY_COPIES_KEPT. */
export function keepDailyCopy(path: string, folder: string, today: string): void {
  mkdirSync(folder, { recursive: true })
  const copy = join(folder, `banan-${today}.sqlite`)
  if (!existsSync(copy)) copyFileSync(path, copy)
  const copies = readdirSync(folder)
    .filter((name) => /^banan-\d{4}-\d{2}-\d{2}\.sqlite$/.test(name))
    .sort()
  while (copies.length > DAILY_COPIES_KEPT) unlinkSync(join(folder, copies.shift()!))
}

export function openDatabaseFile(SQL: SqlJsStatic, folder: string, today: string): DatabaseFile {
  mkdirSync(folder, { recursive: true })
  const path = join(folder, DATABASE_FILE_NAME)
  let connection: SqliteConnection | undefined
  let unsaved = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const writeNow = () => {
    clearTimeout(timer)
    if (!unsaved || !connection) return
    writeFileSync(path + '.tmp', connection.exportBytes())
    renameSync(path + '.tmp', path)
    unsaved = false
  }
  const onChange = () => {
    unsaved = true
    clearTimeout(timer)
    timer = setTimeout(writeNow, WRITE_DELAY_MS)
  }

  const bytes = existsSync(path) ? readFileSync(path) : null
  if (bytes) {
    tryTo(() => copyFileSync(path, join(folder, PREVIOUS_SESSION)))
    tryTo(() => keepDailyCopy(path, join(folder, DAILY_FOLDER), today))
  }
  let unreadableFileMovedTo: string | null = null
  try {
    connection = new SqliteConnection(SQL, bytes, onChange)
    if (connection.integrityCheck() !== 'ok') throw new Error('damaged database')
  } catch {
    unreadableFileMovedTo = join(folder, `banan.unreadable-${Date.now()}.sqlite`)
    tryTo(() => renameSync(path, unreadableFileMovedTo!))
    connection = new SqliteConnection(SQL, null, onChange)
  }
  return { connection, path, unreadableFileMovedTo, writeNow }
}
