import fs from "node:fs";

// Main migrate function
export function migrate(): void {
  ensureBackupDb();
  const db = new Database(DB_PATH, { create: true });
  try {
    getMigrationTable(db);
    
    // Migration 1
    if (!isMigrationApplied(db, 1)) {
      console.log("🔄 Running migration 1...");
      migrate1(db);
      recordMigration(db, 1);
      console.log("✅ Migration 1 applied.");
    }
    
    // Migration 2
    if (!isMigrationApplied(db, 2)) {
      console.log("🔄 Running migration 2...");
      migrate2(db);
      recordMigration(db, 2);
      console.log("✅ Migration 2 applied.");
    }
    
    // Migration 3
    if (!isMigrationApplied(db, 3)) {
      console.log("🔄 Running migration 3...");
      migrate3(db);
      recordMigration(db, 3);
      console.log("✅ Migration 3 applied.");
    }

    // Migration 4
    if (!isMigrationApplied(db, 4)) {
      console.log("🔄 Running migration 4...");
      migrate4(db);
      recordMigration(db, 4);
      console.log("✅ Migration 4 applied.");
    }
  } finally {
    db.close();
  }
  console.log("✅ Migrations complete.");
}
import path from "node:path";
import Database from "bun:sqlite";

const DATA_DIR = process.env.CAREPOINT_DATA_DIR ?? path.join(import.meta.dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "carepoint.db");
const BACKUP_DIR = path.join(DATA_DIR, "backups");

export function ensureBackupDb(): string {
  // A fresh host (or a freshly mounted disk) may not have the data directory yet.
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  if (!fs.existsSync(DB_PATH)) {
    console.warn("⚠️ No existing DB found; skipping backup.");
    return "";
  }

  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(BACKUP_DIR, `carepoint-${timestamp}.db`);
  fs.copyFileSync(DB_PATH, backupPath);
  console.log("🛡️ Backup created: " + backupPath);
  return backupPath;
}

export function getMigrationTable(db: Database): void {
  db.query("CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT DEFAULT (datetime('now'))) ").run();
}

export function isMigrationApplied(db: Database, version: number): boolean {
  const row = db.query("SELECT COUNT(*) AS count FROM schema_migrations WHERE version = ?").get(version) as any;
  return (row?.count ?? 0) > 0;
}

export function recordMigration(db: Database, version: number): void {
  db.query("INSERT INTO schema_migrations (version) VALUES (?)").run(version);
}

// Migration 1: Create doctors, services, faqs, settings tables
export function migrate1(db: Database): void {
  // doctors table
  db.query("CREATE TABLE IF NOT EXISTS doctors (" +
    "id TEXT PRIMARY KEY," +
    "name_en TEXT NOT NULL," +
    "name_hi TEXT," +
    "specialty TEXT NOT NULL," +
    "photo_path TEXT DEFAULT ''," +
    "bio_en TEXT DEFAULT ''," +
    "bio_hi TEXT DEFAULT ''," +
    "active INTEGER DEFAULT 1," +
    "created_at TEXT DEFAULT (datetime('now'))," +
    "updated_at TEXT DEFAULT (datetime('now'))" +
  ")").run();

  // services table
  db.query("CREATE TABLE IF NOT EXISTS services (" +
    "id TEXT PRIMARY KEY," +
    "name_en TEXT NOT NULL," +
    "name_hi TEXT," +
    "description_en TEXT DEFAULT ''," +
    "description_hi TEXT DEFAULT ''," +
    "price_en TEXT DEFAULT '0'," +
    "price_hi TEXT DEFAULT '0'," +
    "duration_minutes INTEGER DEFAULT 30," +
    "active INTEGER DEFAULT 1," +
    "created_at TEXT DEFAULT (datetime('now'))," +
    "updated_at TEXT DEFAULT (datetime('now'))" +
  ")").run();

  // faqs table
  db.query("CREATE TABLE IF NOT EXISTS faqs (" +
    "id TEXT PRIMARY KEY," +
    "question_en TEXT NOT NULL," +
    "question_hi TEXT DEFAULT ''," +
    "answer_en TEXT NOT NULL," +
    "answer_hi TEXT DEFAULT ''," +
    "order_index INTEGER DEFAULT 0," +
    "active INTEGER DEFAULT 1," +
    "created_at TEXT DEFAULT (datetime('now'))," +
    "updated_at TEXT DEFAULT (datetime('now'))" +
  ")").run();

  // settings table
  db.query("CREATE TABLE IF NOT EXISTS settings (" +
    "key TEXT PRIMARY KEY," +
    "value_en TEXT DEFAULT ''," +
    "value_hi TEXT DEFAULT ''," +
    "updated_at TEXT DEFAULT (datetime('now'))" +
  ")").run();
}

// Migration 2: Create appointment_events table
export function migrate2(db: Database): void {
  db.query("CREATE TABLE IF NOT EXISTS appointment_events (" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT," +
    "appointment_reference TEXT NOT NULL," +
    "event_type TEXT NOT NULL," +
    "event_detail TEXT NOT NULL," +
    "created_at TEXT DEFAULT (datetime('now'))" +
  ")").run();
}

// Migration 3: Create notifications table
export function migrate3(db: Database): void {
  db.query("CREATE TABLE IF NOT EXISTS notifications (" +
    "id INTEGER PRIMARY KEY AUTOINCREMENT," +
    "type TEXT NOT NULL," +
    "title_en TEXT DEFAULT ''," +
    "title_hi TEXT DEFAULT ''," +
    "message_en TEXT DEFAULT ''," +
    "message_hi TEXT DEFAULT ''," +
    "reference TEXT," +
    "read INTEGER DEFAULT 0," +
    "created_at TEXT DEFAULT (datetime('now'))" +
  ")").run();
}

// Migration 4: bring appointments in line with the booking API
//
// Early builds stored the patient as `name`/`phone` and had no service column.
// The API reads `patient_name`, `patient_phone`, `service_id` and the two
// timestamps, so the table is rebuilt once and legacy rows are copied across.
export function migrate4(db: Database): void {
  const tableExists = db
    .query("SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name = 'appointments'")
    .get() as { count: number };
  const columns = tableExists.count > 0
    ? (db.query("PRAGMA table_info(appointments)").all() as { name: string }[])
    : [];
  const hasCurrentShape = columns.some((column) => column.name === "patient_name");
  const hasLegacyRows = tableExists.count > 0 && !hasCurrentShape;

  if (hasLegacyRows) {
    db.query("DROP TABLE IF EXISTS appointments_legacy").run();
    db.query("ALTER TABLE appointments RENAME TO appointments_legacy").run();
  }

  db.query(
    "CREATE TABLE IF NOT EXISTS appointments (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "reference TEXT NOT NULL UNIQUE," +
      "doctor_id TEXT NOT NULL," +
      "service_id TEXT," +
      "patient_name TEXT NOT NULL," +
      "patient_phone TEXT NOT NULL," +
      "patient_email TEXT DEFAULT ''," +
      "date TEXT NOT NULL," +
      "time TEXT NOT NULL," +
      "notes TEXT DEFAULT ''," +
      "language TEXT DEFAULT 'en'," +
      "admin_note TEXT DEFAULT ''," +
      "status TEXT NOT NULL DEFAULT 'requested'," +
      "created_at TEXT NOT NULL DEFAULT (datetime('now'))," +
      "updated_at TEXT NOT NULL DEFAULT (datetime('now'))" +
    ")",
  ).run();
  db.query(
    "CREATE INDEX IF NOT EXISTS idx_appointments_created ON appointments (created_at)",
  ).run();
  db.query(
    "CREATE INDEX IF NOT EXISTS idx_appointments_slot ON appointments (doctor_id, date, time)",
  ).run();

  if (hasLegacyRows) {
    db.query(
      "INSERT INTO appointments (reference, doctor_id, service_id, patient_name, patient_phone, patient_email, date, time, notes, language, status, created_at, updated_at) " +
        "SELECT reference, doctor_id, NULL, name, phone, '', date, time, COALESCE(notes, ''), COALESCE(language, 'en'), status, created_at, created_at FROM appointments_legacy",
    ).run();
  }
}
