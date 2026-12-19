-- Push notifications (Phase 1 app work).
--
-- push_subscriptions: one row per device that said yes to notifications.
-- The endpoint is the browser's unique push address; if another member signs
-- in on the same device, the row moves to them (see /api/push/subscribe).
--
-- users.notify_streak / notify_messages: the member's own switches on their
-- profile. Default on, but nothing is sent until a device subscribes.

BEGIN;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent VARCHAR(300),
  created_at TIMESTAMPTZ DEFAULT now(),
  last_success_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id);

ALTER TABLE users ADD COLUMN IF NOT EXISTS notify_streak BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE users ADD COLUMN IF NOT EXISTS notify_messages BOOLEAN NOT NULL DEFAULT true;

COMMIT;
