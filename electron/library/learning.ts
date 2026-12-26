/** Reading and writing what the learners have done (shared/learning.ts) in the database. */
import { DEFAULT_GAMES } from '../../shared/game-tuning'
import {
  DEFAULT_BACKGROUND,
  DEFAULT_CHOICES,
  DEFAULT_FONTS,
  DEFAULT_KEYBOARD_LOOK,
  DEFAULT_SOUNDS,
  type Attempt,
  type FinishedPractice,
  type GameScore,
  type KeyDay,
  type Learner,
  type LearningData,
  type OwnText,
} from '../../shared/learning'
import type { SqliteConnection } from './sqlite-connection'

const LAST_LEARNER = 'lastLearnerId'

type LearnerRow = Omit<
  Learner,
  'keyboard' | 'fonts' | 'sounds' | 'background' | 'choices' | 'games'
> & {
  keyboard: string | null
  fonts: string | null
  sounds: string | null
  background: Learner['background'] | null
  choices: string | null
  games: string | null
}

/** A learner from before the choice was there, or an unreadable one, gets it as it comes. */
function readChoice<T>(json: string | null, asItComes: T): T {
  try {
    return { ...asItComes, ...(JSON.parse(json ?? '{}') as Partial<T>) }
  } catch {
    return asItComes
  }
}

export function readLearning(db: SqliteConnection): LearningData {
  const last = db.one<{ value: string | null }>('SELECT value FROM settings WHERE key = ?', [
    LAST_LEARNER,
  ])
  return {
    learners: db
      .all<LearnerRow>(
        `SELECT id, name, layout, keyboard, fonts, sounds, background, choices, games, starts_at AS startsAt, created_at AS createdAt
         FROM learners ORDER BY created_at, rowid`,
      )
      .map((row) => ({
        ...row,
        keyboard: readChoice(row.keyboard, DEFAULT_KEYBOARD_LOOK),
        fonts: readChoice(row.fonts, DEFAULT_FONTS),
        sounds: readChoice(row.sounds, DEFAULT_SOUNDS),
        background: row.background ?? DEFAULT_BACKGROUND,
        choices: readChoice(row.choices, DEFAULT_CHOICES),
        games: readChoice(row.games, DEFAULT_GAMES),
      })),
    attempts: db.all<Attempt>(
      'SELECT learner_id AS learnerId, part, accuracy, speed, at FROM attempts ORDER BY id',
    ),
    keyDays: db.all<KeyDay>(
      `SELECT learner_id AS learnerId, character, day, presses, slips, time
       FROM key_stats ORDER BY day, rowid`,
    ),
    texts: db
      .all<Omit<OwnText, 'withMarks'> & { withMarks: number }>(
        `SELECT id, learner_id AS learnerId, title, text, with_marks AS withMarks, place,
           created_at AS createdAt
         FROM own_texts ORDER BY rowid`,
      )
      .map((row) => ({ ...row, withMarks: row.withMarks === 1 })),
    scores: db.all<GameScore>(
      'SELECT learner_id AS learnerId, game, score, at FROM game_scores ORDER BY id',
    ),
    lastLearnerId: last?.value ?? null,
  }
}

export function writeLearner(db: SqliteConnection, learner: Learner): void {
  db.transaction(() =>
    // not INSERT OR REPLACE: that deletes the old row first, and the learner's work with it
    db.run(
      `INSERT INTO learners (id, name, layout, keyboard, fonts, sounds, background, choices,
         games, starts_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET name = excluded.name, layout = excluded.layout,
         keyboard = excluded.keyboard, fonts = excluded.fonts, sounds = excluded.sounds, background = excluded.background,
         choices = excluded.choices, games = excluded.games,
         starts_at = excluded.starts_at`,
      [
        learner.id,
        learner.name,
        learner.layout,
        JSON.stringify(learner.keyboard),
        JSON.stringify(learner.fonts),
        JSON.stringify(learner.sounds),
        learner.background,
        JSON.stringify(learner.choices),
        JSON.stringify(learner.games),
        learner.startsAt,
        learner.createdAt,
      ],
    ),
  )
}

export function deleteLearner(db: SqliteConnection, id: string): void {
  db.transaction(() => {
    db.run('DELETE FROM learners WHERE id = ?', [id])
    db.run('DELETE FROM settings WHERE key = ? AND value = ?', [LAST_LEARNER, id])
  })
}

export function writePractice(db: SqliteConnection, { attempt, keys }: FinishedPractice): void {
  db.transaction(() => {
    db.run('INSERT INTO attempts (learner_id, part, accuracy, speed, at) VALUES (?, ?, ?, ?, ?)', [
      attempt.learnerId,
      attempt.part,
      attempt.accuracy,
      attempt.speed,
      attempt.at,
    ])
    for (const key of keys) {
      db.run(
        `INSERT INTO key_stats (learner_id, character, day, presses, slips, time)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (learner_id, character, day) DO UPDATE SET
           presses = presses + excluded.presses, slips = slips + excluded.slips,
           time = time + excluded.time`,
        [key.learnerId, key.character, key.day, key.presses, key.slips, key.time],
      )
    }
  })
}

export function writeLastLearner(db: SqliteConnection, id: string | null): void {
  db.transaction(() =>
    db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [LAST_LEARNER, id]),
  )
}

export function writeText(db: SqliteConnection, text: OwnText): void {
  db.transaction(() =>
    db.run(
      `INSERT INTO own_texts (id, learner_id, title, text, with_marks, place, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET title = excluded.title, text = excluded.text,
         with_marks = excluded.with_marks, place = excluded.place`,
      [
        text.id,
        text.learnerId,
        text.title,
        text.text,
        text.withMarks ? 1 : 0,
        text.place,
        text.createdAt,
      ],
    ),
  )
}

export function deleteText(db: SqliteConnection, id: string): void {
  db.transaction(() => db.run('DELETE FROM own_texts WHERE id = ?', [id]))
}

export function writeScore(db: SqliteConnection, { learnerId, game, score, at }: GameScore): void {
  db.transaction(() =>
    db.run('INSERT INTO game_scores (learner_id, game, score, at) VALUES (?, ?, ?, ?)', [
      learnerId,
      game,
      score,
      at,
    ]),
  )
}
