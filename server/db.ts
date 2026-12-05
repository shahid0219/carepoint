import Database from "bun:sqlite";
import type { Database as DbType } from "bun:sqlite";

let db: DbType | null = null;

export function getDb(): DbType {
  if (!db) {
    const dbPath = import.meta.dirname + "/../data/carepoint.db";
    db = new Database(dbPath, { create: true });
    console.log(`📦 DB initialized at: ${dbPath}`);
  }
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
    console.log("🔒 DB connection closed.");
  }
}

export async function withDb<T>(fn: (db: DbType) => Promise<T>): Promise<T> {
  const database = getDb();
  try {
    return await fn(database);
  } finally {
    // do not close shared connection
  }
}

export function exec(sql: string): void {
  const database = getDb();
  database.exec(sql);
}

export function queryOne<T>(sql: string, params?: unknown[]): T | null {
  const database = getDb();
  const result = database.query(sql).get(...(params as any[] ?? []));
  return result as T | null;
}

export function queryMany<T>(sql: string, params?: unknown[]): T[] {
  const database = getDb();
  const result = database.query(sql).all(...(params as any[] ?? []));
  return result as T[];
}

export function queryArray<T>(sql: string, params?: unknown[]): T[][] {
  const database = getDb();
  const result = database.query(sql).all(...(params as any[] ?? []));
  return result as T[][];
}
