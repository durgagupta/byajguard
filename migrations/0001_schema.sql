-- ByajGuard D1 Schema: Nepal Commercial Banks & 5-Year Base Rate History

CREATE TABLE IF NOT EXISTS banks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Government', 'Joint Venture', 'Private')),
  current_base_rate REAL NOT NULL,
  typical_premium REAL NOT NULL,
  ltv_limit_percent INTEGER NOT NULL DEFAULT 80,
  max_tenure_years INTEGER NOT NULL DEFAULT 25,
  note TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bank_base_rate_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bank_id TEXT NOT NULL,
  period TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  base_rate REAL NOT NULL,
  FOREIGN KEY (bank_id) REFERENCES banks(id) ON DELETE CASCADE,
  UNIQUE (bank_id, period)
);

CREATE INDEX IF NOT EXISTS idx_history_bank_order
  ON bank_base_rate_history (bank_id, sort_order);

