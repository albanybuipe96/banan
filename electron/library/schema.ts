/**
 * The database's tables. Each entry of MIGRATIONS upgrades the file by one step; SQLite's
 * `user_version` counts how many have run (sqlite-connection.ts).
 *
 * Never edit a migration that has shipped: add a new one at the end.
 */
export const MIGRATIONS: string[] = [
  // 1: the learners and what they have done
  `
  CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE learners (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, layout TEXT NOT NULL, created_at TEXT NOT NULL);
  CREATE TABLE attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
    part TEXT NOT NULL, accuracy REAL NOT NULL, speed REAL NOT NULL, at TEXT NOT NULL);
  CREATE TABLE key_stats (
    learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
    character TEXT NOT NULL, day TEXT NOT NULL,
    presses INTEGER NOT NULL, slips INTEGER NOT NULL, time REAL NOT NULL,
    PRIMARY KEY (learner_id, character, day));
  CREATE INDEX ix_attempts_learner ON attempts(learner_id);
  `,
  // 2: how each learner wants the keyboard on the screen (JSON; null means as it comes)
  `
  ALTER TABLE learners ADD COLUMN keyboard TEXT;
  `,
  // 3: the fonts each learner reads in (JSON; null means as they come)
  `
  ALTER TABLE learners ADD COLUMN fonts TEXT;
  `,
  // 4: what each learner hears (JSON; null means as it comes)
  `
  ALTER TABLE learners ADD COLUMN sounds TEXT;
  `,
  // 5: the texts learners bring to practise on
  `
  CREATE TABLE own_texts (
    id TEXT PRIMARY KEY,
    learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
    title TEXT NOT NULL, text TEXT NOT NULL, with_marks INTEGER NOT NULL,
    place INTEGER NOT NULL, created_at TEXT NOT NULL);
  CREATE INDEX ix_own_texts_learner ON own_texts(learner_id);
  `,
  // 6: the lesson the placement test put each learner at
  `
  ALTER TABLE learners ADD COLUMN starts_at INTEGER NOT NULL DEFAULT 1;
  `,
  // 7: the games played
  `
  CREATE TABLE game_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
    game TEXT NOT NULL, score INTEGER NOT NULL, at TEXT NOT NULL);
  CREATE INDEX ix_game_scores_learner ON game_scores(learner_id);
  `,
  // 8: what each learner has behind the app (null means as it comes)
  `
  ALTER TABLE learners ADD COLUMN background TEXT;
  `,
  // 9: the learner's smaller choices, together (JSON; null means as they come)
  `
  ALTER TABLE learners ADD COLUMN choices TEXT;
  `,
  // 10: how each learner wants the games to go (JSON; null means as they come)
  `
  ALTER TABLE learners ADD COLUMN games TEXT;
  `,
]
