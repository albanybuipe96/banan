/**
 * A small wrapper around an sql.js database: queries that return plain objects, transactions,
 * and the schema upgrades. Kept separate so the library code reads like the queries it runs.
 */
import type { Database, SqlJsStatic, SqlValue } from 'sql.js'
import { MIGRATIONS } from './schema'

/** A value for a `?` in a query. `undefined` is stored as NULL. */
export type QueryValue = SqlValue | undefined

export class SqliteConnection {
  private readonly database: Database

  /**
   * @param bytes    the database file's contents; null or empty for a new database
   * @param onChange called after every change that should be written to disk
   */
  constructor(
    SQL: SqlJsStatic,
    bytes: ArrayLike<number> | null,
    private readonly onChange: () => void = () => {},
  ) {
    this.database = bytes && bytes.length ? new SQL.Database(bytes) : new SQL.Database()
    this.turnOnForeignKeys()
    this.upgradeSchema()
  }

  /** All rows of a query. The row type `T` must match the query's column names. */
  all<T>(sql: string, values: QueryValue[] = []): T[] {
    const statement = this.database.prepare(sql)
    statement.bind(values.map((value) => (value === undefined ? null : value)))
    const rows: T[] = []
    while (statement.step()) rows.push(statement.getAsObject() as T)
    statement.free()
    return rows
  }

  /** The first row of a query, or null. */
  one<T>(sql: string, values: QueryValue[] = []): T | null {
    return this.all<T>(sql, values)[0] ?? null
  }

  run(sql: string, values: QueryValue[] = []): void {
    this.database.run(
      sql,
      values.map((value) => (value === undefined ? null : value)),
    )
  }

  /**
   * Runs `work` as one transaction: either all its changes are kept, or (if it throws) none are.
   * Afterwards the file is marked as needing to be written.
   */
  transaction<T>(work: () => T): T {
    this.database.run('BEGIN')
    try {
      const result = work()
      this.database.run('COMMIT')
      this.onChange()
      return result
    } catch (error) {
      try {
        this.database.run('ROLLBACK')
      } catch {
        // the transaction may already have ended; the original error matters more
      }
      throw error
    }
  }

  /** How many migrations have run (see schema.ts). */
  schemaVersion(): number {
    return Number(this.one<{ user_version: number }>('PRAGMA user_version')!.user_version) | 0
  }

  /** The whole database file, to write to disk. */
  exportBytes(): Uint8Array {
    const bytes = this.database.export()
    // exporting resets SQLite's settings, so foreign keys are switched on again
    this.turnOnForeignKeys()
    return bytes
  }

  /** 'ok' when SQLite finds nothing wrong with the file. */
  integrityCheck(): string {
    return String(this.one<{ integrity_check: string }>('PRAGMA integrity_check')!.integrity_check)
  }

  private turnOnForeignKeys(): void {
    this.database.run('PRAGMA foreign_keys = ON')
  }

  private upgradeSchema(): void {
    for (let version = this.schemaVersion(); version < MIGRATIONS.length; version++) {
      this.transaction(() => {
        this.database.exec(MIGRATIONS[version]!)
        this.database.run(`PRAGMA user_version = ${version + 1}`)
      })
    }
  }
}
