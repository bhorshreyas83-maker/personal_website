import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'submissions.db');
export const db = new Database(dbPath);

// Enable WAL mode for high concurrency
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('busy_timeout = 10000');
db.pragma('cache_size = -64000');

// Initialize database tables
export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      submission_uuid TEXT UNIQUE NOT NULL,
      idempotency_key TEXT UNIQUE NOT NULL,
      session_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      organization TEXT,
      message TEXT,
      ip_address TEXT,
      user_agent TEXT,
      created_at DATETIME DEFAULT (datetime('now', 'localtime')),
      status TEXT DEFAULT 'confirmed'
    );

    CREATE TABLE IF NOT EXISTS email_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email_uuid TEXT UNIQUE NOT NULL,
      recipient TEXT NOT NULL,
      recipient_type TEXT NOT NULL, -- 'user' | 'admin'
      subject TEXT NOT NULL,
      html_content TEXT NOT NULL,
      status TEXT DEFAULT 'sent',
      sent_at DATETIME DEFAULT (datetime('now', 'localtime')),
      submission_id INTEGER,
      FOREIGN KEY (submission_id) REFERENCES submissions(id)
    );

    CREATE TABLE IF NOT EXISTS system_state (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Initialize system target capacity if not exists
  const targetCheck = db.prepare('SELECT value FROM system_state WHERE key = ?').get('target_capacity');
  if (!targetCheck) {
    db.prepare('INSERT INTO system_state (key, value) VALUES (?, ?)').run('target_capacity', '100');
    db.prepare('INSERT INTO system_state (key, value) VALUES (?, ?)').run('admin_100_notified', 'false');
  }
}

// Get current submission count
export function getSubmissionCount() {
  const row = db.prepare('SELECT COUNT(*) as count FROM submissions').get();
  return row ? row.count : 0;
}

// Check if email already submitted
export function checkEmailExists(email) {
  const row = db.prepare('SELECT id, submission_uuid, full_name, created_at FROM submissions WHERE LOWER(email) = LOWER(?)').get(email);
  return row || null;
}

// Check if session already submitted
export function checkSessionExists(sessionId) {
  if (!sessionId) return null;
  const row = db.prepare('SELECT id, submission_uuid, full_name, created_at FROM submissions WHERE session_id = ?').get(sessionId);
  return row || null;
}

// Check if idempotency key exists (for safe retries)
export function getByIdempotencyKey(key) {
  return db.prepare('SELECT * FROM submissions WHERE idempotency_key = ?').get(key);
}

// Atomic Insert Submission with Transaction
export const insertSubmissionTx = db.transaction((data) => {
  const {
    submission_uuid,
    idempotency_key,
    session_id,
    full_name,
    email,
    phone,
    organization,
    message,
    ip_address,
    user_agent
  } = data;

  // Insert submission
  const insertStmt = db.prepare(`
    INSERT INTO submissions (
      submission_uuid,
      idempotency_key,
      session_id,
      full_name,
      email,
      phone,
      organization,
      message,
      ip_address,
      user_agent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = insertStmt.run(
    submission_uuid,
    idempotency_key,
    session_id,
    full_name,
    email.toLowerCase().trim(),
    phone,
    organization || '',
    message || '',
    ip_address || '127.0.0.1',
    user_agent || 'Unknown'
  );

  const newCount = getSubmissionCount();
  const newRecord = db.prepare('SELECT * FROM submissions WHERE id = ?').get(result.lastInsertRowid);

  let milestone100Triggered = false;
  if (newCount === 100) {
    const adminNotifiedRow = db.prepare('SELECT value FROM system_state WHERE key = ?').get('admin_100_notified');
    if (adminNotifiedRow && adminNotifiedRow.value === 'false') {
      db.prepare('UPDATE system_state SET value = ? WHERE key = ?').run('true', 'admin_100_notified');
      milestone100Triggered = true;
    }
  }

  return {
    record: newRecord,
    currentCount: newCount,
    milestone100Triggered
  };
});

// Safe Multi-User Concurrent Insert with automatic lock retry
export function executeInsertWithRetry(data, maxAttempts = 5) {
  let attempt = 0;
  while (attempt < maxAttempts) {
    try {
      return insertSubmissionTx(data);
    } catch (err) {
      if (err.code === 'SQLITE_BUSY' || (err.message && err.message.toLowerCase().includes('locked'))) {
        attempt++;
        if (attempt >= maxAttempts) throw err;
        const sleepMs = Math.floor(15 * Math.pow(1.5, attempt) + Math.random() * 20);
        try {
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, sleepMs);
        } catch (_) {
          // fallback sync sleep
        }
      } else {
        throw err;
      }
    }
  }
  return insertSubmissionTx(data);
}

// Record Sent Email in Outbox
export function recordEmailOutbox({ email_uuid, recipient, recipient_type, subject, html_content, submission_id }) {
  const stmt = db.prepare(`
    INSERT INTO email_outbox (email_uuid, recipient, recipient_type, subject, html_content, submission_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  return stmt.run(email_uuid, recipient, recipient_type, subject, html_content, submission_id || null);
}

// Get all submissions with pagination / search
export function getAllSubmissions({ limit = 100, offset = 0, search = '' } = {}) {
  if (search) {
    const s = `%${search.toLowerCase()}%`;
    const rows = db.prepare(`
      SELECT * FROM submissions
      WHERE LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(organization) LIKE ? OR submission_uuid LIKE ?
      ORDER BY id DESC LIMIT ? OFFSET ?
    `).all(s, s, s, s, limit, offset);
    return rows;
  }
  return db.prepare('SELECT * FROM submissions ORDER BY id DESC LIMIT ? OFFSET ?').all(limit, offset);
}

// Get all outbox emails
export function getAllOutbox({ limit = 100 } = {}) {
  return db.prepare('SELECT * FROM email_outbox ORDER BY id DESC LIMIT ?').all(limit);
}

// Reset database (for demo & testing purposes)
export function resetDatabase() {
  db.prepare('DELETE FROM email_outbox').run();
  db.prepare('DELETE FROM submissions').run();
  db.prepare("UPDATE system_state SET value = 'false' WHERE key = 'admin_100_notified'").run();
  return { success: true, count: 0 };
}
