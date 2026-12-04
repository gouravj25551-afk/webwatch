-- One row per monitor per UTC day with check totals, so uptime figures read ~30 small rows
-- instead of every check from the last 30 days (about 8,600 rows per 5-minute monitor).
-- WITHOUT ROWID keeps each upsert to a single row write.
CREATE TABLE monitor_daily_stats (
  monitor_id TEXT NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  up INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (monitor_id, day)
) WITHOUT ROWID;

-- Backfill from existing checks so uptime figures don't reset when this ships.
INSERT INTO monitor_daily_stats (monitor_id, day, total, up)
  SELECT c.monitor_id, substr(c.checked_at, 1, 10), COUNT(*), SUM(c.is_up)
  FROM checks c JOIN monitors m ON m.id = c.monitor_id
  GROUP BY c.monitor_id, substr(c.checked_at, 1, 10);
