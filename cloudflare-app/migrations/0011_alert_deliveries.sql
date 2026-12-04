-- One row per alert email WebWatch tried to send (down, recovery or test), so a failed alert
-- leaves a record and shows up in the incident history instead of disappearing.
CREATE TABLE alert_deliveries (
  id TEXT PRIMARY KEY,
  monitor_id TEXT NOT NULL REFERENCES monitors(id) ON DELETE CASCADE,
  incident_id TEXT REFERENCES incidents(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  attempts INTEGER NOT NULL,
  recipients INTEGER NOT NULL,
  error TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX alert_deliveries_incident ON alert_deliveries(incident_id);
CREATE INDEX alert_deliveries_monitor_time ON alert_deliveries(monitor_id, created_at DESC);
