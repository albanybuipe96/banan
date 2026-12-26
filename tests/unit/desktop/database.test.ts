import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import initSqlJs, { type SqlJsStatic } from 'sql.js'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { keepDailyCopy, openDatabaseFile } from '../../../electron/library/database-file'
import {
  deleteLearner,
  deleteText,
  readLearning,
  writeLastLearner,
  writeLearner,
  writePractice,
  writeScore,
  writeText,
} from '../../../electron/library/learning'
import { MIGRATIONS } from '../../../electron/library/schema'
import { SqliteConnection } from '../../../electron/library/sqlite-connection'
import { handleLearningRequests } from '../../../electron/learning-ipc'
import { CHANNELS } from '../../../shared/desktop-bridge'
import { DEFAULT_GAMES } from '../../../shared/game-tuning'
import {
  DEFAULT_FONTS,
  DEFAULT_SOUNDS,
  nothingSaved,
  type Learner,
  type LearningData,
} from '../../../shared/learning'
import {
  withLearner,
  withoutLearner,
  withoutText,
  withPractice,
  withText,
} from '@/domain/learners/change-saved'
import { withScore } from '@/domain/learners/games'
import { learner, ownText, practice, score } from '../../helpers/learning'

let SQL: SqlJsStatic
beforeAll(async () => {
  SQL = await initSqlJs({
    locateFile: (file) => resolve(__dirname, '../../../node_modules/sql.js/dist', file),
  })
})

describe('the database', () => {
  let db: SqliteConnection
  beforeEach(() => {
    db = new SqliteConnection(SQL, null)
  })

  it('starts with nothing saved, and counts its upgrades', () => {
    expect(readLearning(db)).toEqual(nothingSaved())
    expect(db.schemaVersion()).toBe(MIGRATIONS.length)
  })

  it('does to the data exactly what the page does', () => {
    let page: LearningData = nothingSaved()
    const step = (inPage: LearningData) => {
      page = inPage
      expect(readLearning(db)).toEqual(page)
    }
    const [a, b] = [learner('a', 'مريم'), learner('bb', 'Yusuf', 'windows')]
    writeLearner(db, a)
    step(withLearner(page, a))
    writeLearner(db, b)
    step(withLearner(page, b))
    // the same day twice adds up; another day stays apart
    for (const done of [
      practice('a'),
      practice('a'),
      practice('bb'),
      practice('a', '2-keys', '2026-12-25'),
    ]) {
      writePractice(db, done)
      step(withPractice(page, done))
    }
    expect(page.keyDays[0]).toMatchObject({ character: 'ب', presses: 20, slips: 2, time: 6000 })
    // changing a learner keeps what the learner did
    const changed: Learner = {
      ...a,
      name: 'مريم بنت علي',
      keyboard: { hands: false, faintness: 40, latin: true },
      fonts: { texts: 'katibeh', interface: 'reem-kufi' },
      background: 'dusk',
      choices: {
        theme: 'wine',
        textSize: 'large',
        marks: 'strict',
        language: 'en',
        clearness: 80,
        birds: 'many',
        fish: 'few',
      },
      games: { ...DEFAULT_GAMES, rain: { speed: 70, words: 3, gap: 2 } },
      startsAt: 16,
      sounds: { keys: 'wood', keysVolume: 10, music: false, musicVolume: 20 },
    }
    writeLearner(db, changed)
    step(withLearner(page, changed))
    for (const text of [
      ownText('1', 'a'),
      ownText('2', 'bb'),
      ownText('3', 'bb'),
      { ...ownText('2', 'bb'), title: 'آخر', withMarks: true, place: 2 },
    ]) {
      writeText(db, text)
      step(withText(page, text))
    }
    deleteText(db, '3')
    step(withoutText(page, '3'))
    for (const played of [score('a', 7), score('bb', 9), score('bb', 3)]) {
      writeScore(db, played)
      step(withScore(page, played))
    }
    writeLastLearner(db, 'a')
    step({ ...page, lastLearnerId: 'a' })
    deleteLearner(db, 'a')
    step(withoutLearner(page, 'a'))
    expect(page.attempts).toHaveLength(1)
    expect(page.texts).toHaveLength(1)
  })

  it('opens a database from before the keyboard and fonts could be changed, with everything in it', () => {
    const old = new SQL.Database()
    old.exec(MIGRATIONS[0]!)
    old.run('PRAGMA user_version = 1')
    old.run("INSERT INTO learners VALUES ('a', 'مريم', 'windows', '2026-12-24T10:00:00.000Z')")
    old.run("INSERT INTO attempts VALUES (1, 'a', '1-keys', 1, 20, '2026-12-24T10:00:00.000Z')")
    const upgraded = readLearning(new SqliteConnection(SQL, old.export()))
    expect(upgraded.learners).toEqual([
      { ...learner('a', 'مريم', 'windows'), createdAt: '2026-12-24T10:00:00.000Z' },
    ])
    expect(upgraded.attempts).toHaveLength(1)
  })

  it('keeps the keyboard chosen in a database from before the fonts', () => {
    const old = new SQL.Database()
    old.exec(MIGRATIONS[0]! + MIGRATIONS[1]!)
    old.run('PRAGMA user_version = 2')
    const keyboard = { hands: false, faintness: 60, latin: false }
    old.run("INSERT INTO learners VALUES ('a', 'مريم', 'mac', '2026-12-25T01:00:00.000Z', ?)", [
      JSON.stringify(keyboard),
    ])
    const { learners } = readLearning(new SqliteConnection(SQL, old.export()))
    expect(learners[0]).toMatchObject({ keyboard, fonts: DEFAULT_FONTS, sounds: DEFAULT_SOUNDS })
  })

  it('answers false when a save fails, and keeps none of it', () => {
    const handlers = new Map<string, (event: unknown, value: unknown) => unknown>()
    handleLearningRequests({ handle: handlers.set.bind(handlers) } as never, db)
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(handlers.get(CHANNELS.savePractice)!({}, practice('nobody'))).toBe(false)
    expect(quiet).toHaveBeenCalled()
    quiet.mockRestore()
    expect(handlers.get(CHANNELS.saveLearner)!({}, learner('a'))).toBe(true)
    expect(handlers.get(CHANNELS.savePractice)!({}, practice('a'))).toBe(true)
    expect(handlers.get(CHANNELS.load)!({}, undefined)).toMatchObject({
      attempts: [{ learnerId: 'a' }],
    })
  })
})

describe('the database file', () => {
  const folder = () => mkdtempSync(join(tmpdir(), 'banan-'))

  it('is written, and read again the next time, with a copy of the day before it', () => {
    const at = folder()
    const first = openDatabaseFile(SQL, at, '2026-12-24')
    writeLearner(first.connection, learner('a'))
    first.writeNow()
    const second = openDatabaseFile(SQL, at, '2026-12-25')
    expect(readLearning(second.connection).learners).toEqual([learner('a')])
    expect(readdirSync(join(at, 'Daily copies'))).toEqual(['banan-2026-12-25.sqlite'])
    expect(readdirSync(at)).toContain('banan.previous-session.sqlite')
  })

  it('puts an unreadable file aside, and starts a new one', () => {
    const at = folder()
    writeFileSync(join(at, 'banan.sqlite'), 'not a database')
    const opened = openDatabaseFile(SQL, at, '2026-12-24')
    expect(readFileSync(opened.unreadableFileMovedTo!, 'utf8')).toBe('not a database')
    expect(readLearning(opened.connection)).toEqual(nothingSaved())
  })

  it('keeps the last fourteen daily copies', () => {
    const at = folder()
    const file = join(at, 'banan.sqlite')
    writeFileSync(file, 'x')
    for (let day = 10; day < 30; day++) keepDailyCopy(file, join(at, 'daily'), `2026-12-${day}`)
    const copies = readdirSync(join(at, 'daily')).sort()
    expect(copies).toHaveLength(14)
    expect(copies[0]).toBe('banan-2026-12-16.sqlite')
  })
})
