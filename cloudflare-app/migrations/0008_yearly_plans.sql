-- Yearly Dodo subscription plans (Starter: 2 sites, Pro: 5 sites) replace the free plan.
ALTER TABLE users ADD COLUMN plan TEXT;
ALTER TABLE users ADD COLUMN plan_status TEXT;
ALTER TABLE users ADD COLUMN plan_renews_at TEXT;
ALTER TABLE users ADD COLUMN plan_cancel_at_period_end INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN dodo_customer_id TEXT;
ALTER TABLE users ADD COLUMN dodo_subscription_id TEXT;
ALTER TABLE users ADD COLUMN legacy_free INTEGER NOT NULL DEFAULT 0;

-- Everyone who signed up during the free launch keeps one website free.
UPDATE users SET legacy_free = 1;

CREATE INDEX IF NOT EXISTS idx_users_dodo_subscription ON users(dodo_subscription_id);
