// The parts of sql.js (SQLite compiled to WebAssembly) that the app uses.
// sql.js ships without TypeScript types; this file describes just enough of it.
// Full documentation: https://sql.js.org/documentation/

declare module 'sql.js' {
  /** A value that can be bound to a `?` in a query, or read from a column. */
  export type SqlValue = string | number | null | Uint8Array

  export interface Statement {
    bind(values: SqlValue[]): boolean
    /** Moves to the next result row; false when there are no more. */
    step(): boolean
    /** The current row as { columnName: value }. */
    getAsObject(): Record<string, SqlValue>
    /** Binds the values, runs the statement and resets it, ready to run again. */
    run(values: SqlValue[]): void
    /** Must be called when the statement is no longer needed. */
    free(): boolean
  }

  export interface Database {
    /** Runs one statement and ignores its result. */
    run(sql: string, values?: SqlValue[]): Database
    /** Runs several statements separated by `;`. */
    exec(sql: string): unknown
    prepare(sql: string): Statement
    /** The whole database file, to write to disk. */
    export(): Uint8Array
    close(): void
  }

  export interface SqlJsStatic {
    Database: new (bytes?: ArrayLike<number> | null) => Database
  }

  export interface SqlJsConfig {
    /** Where to find `sql-wasm.wasm`, given its file name. */
    locateFile?: (fileName: string) => string
    /** The contents of `sql-wasm.wasm`, instead of loading it from a file. */
    wasmBinary?: ArrayBuffer | Uint8Array
  }

  export default function initSqlJs(config?: SqlJsConfig): Promise<SqlJsStatic>
}
