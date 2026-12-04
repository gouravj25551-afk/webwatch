-- Pro "team alerts": extra people who get every alert for an account's monitors.
-- A recipient only receives alerts after confirming through the emailed link.
CREATE TABLE alert_recipients (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  verified_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, email)
);

CREATE TABLE alert_recipient_tokens (
  token_hash TEXT PRIMARY KEY,
  recipient_id TEXT NOT NULL REFERENCES alert_recipients(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX alert_recipient_tokens_recipient ON alert_recipient_tokens(recipient_id);
