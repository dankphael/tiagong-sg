-- Native mobile push notification tokens (Expo Push Service -> APNs / FCM)
-- and Sign in with Apple subject column on users.
-- Already applied to Supabase project uyxwbvcqahbhdxqhiwqe on 2026-12-31.

CREATE TABLE IF NOT EXISTS expo_push_tokens (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  platform VARCHAR(20),
  device_name VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT now(),
  last_success_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_expo_push_tokens_user ON expo_push_tokens(user_id);
ALTER TABLE expo_push_tokens ENABLE ROW LEVEL SECURITY;

ALTER TABLE users ADD COLUMN IF NOT EXISTS apple_sub VARCHAR(255);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_apple_sub ON users(apple_sub) WHERE apple_sub IS NOT NULL;
