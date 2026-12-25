import * as SQLite from "expo-sqlite";
import { SCHEMA_STATEMENTS } from "./schema";

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync("hitung_cekih_v2.db");
  }
  return _db;
}

export function initDatabase(): void {
  const db = getDb();
  for (const stmt of SCHEMA_STATEMENTS) {
    db.execSync(stmt);
  }
}

/** Run a function inside a SQLite transaction. Rolls back on error. */
export function withTransaction<T>(fn: () => T): T {
  const db = getDb();
  let result: T;
  db.withTransactionSync(() => {
    result = fn();
  });
  return result!;
}
