-- CarePoint appointment database schema (SQLite)
--
-- The server applies this schema automatically on startup (see server/index.ts):
-- it creates data/carepoint.db if missing and runs the same CREATE TABLE /
-- CREATE INDEX statements with IF NOT EXISTS. This file exists so the schema can
-- be read, reviewed, versioned or applied by hand with the sqlite3 CLI:
--
--   mkdir -p data
--   sqlite3 data/carepoint.db < server/schema.sql
--
-- There are no migrations: the app has a single schema version and no data is
-- ever dropped or altered on startup. To reset a development database, stop the
-- server and delete data/carepoint.db (plus any -wal / -shm files) before restart.

PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS appointments (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  reference     TEXT NOT NULL UNIQUE,
  doctor_id     TEXT NOT NULL,
  service_id    TEXT,
  patient_name  TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  patient_email TEXT DEFAULT '',
  date          TEXT NOT NULL,
  time          TEXT NOT NULL,
  notes         TEXT DEFAULT '',
  language      TEXT DEFAULT 'en',
  admin_note    TEXT DEFAULT '',
  status        TEXT NOT NULL DEFAULT 'requested',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS appointment_events (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  appointment_reference TEXT NOT NULL,
  event_type            TEXT NOT NULL,
  event_detail          TEXT NOT NULL,
  created_at            TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_appointments_created ON appointments (created_at);
CREATE INDEX IF NOT EXISTS idx_appointments_slot ON appointments (doctor_id, date, time);

-- Column notes
--   id             UUID generated with crypto.randomUUID()
--   reference      Public booking reference, format CP-XXXXXX (6 chars, no
--                  ambiguous 0/O/1/I), unique, returned to the patient
--   created_at     ISO-8601 UTC timestamp of the request
--   phone          Normalised 10-digit Indian mobile number (see src/lib/validation.ts)
--   doctor_id      Doctor id from src/data/clinic.ts, or 'any' for no preference
--   doctor_name_*  Doctor name snapshotted at request time, in English and Hindi
--   date           Appointment date, YYYY-MM-DD (clinic local time)
--   time           30-minute slot, HH:MM in 24-hour form (see src/lib/schedule.ts)
--   language       UI language the patient used: 'en' or 'hi'
--   status         'requested' (default) or 'confirmed'; requests are confirmed
--                  by reception, not by the app
--
-- Useful development queries
--   SELECT reference, name, phone, date, time, doctor_name_en, status, created_at
--     FROM appointments ORDER BY created_at DESC;
--   SELECT COUNT(*) FROM appointments;
