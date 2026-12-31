-- Users Table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username VARCHAR(50) UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  age INT,
  occupation VARCHAR(150),
  role VARCHAR(50) DEFAULT 'none',
  gender VARCHAR(50),
  dialect_group VARCHAR(100),
  dialects_known JSONB DEFAULT '[]',
  progress JSONB DEFAULT '{}',
  xp INT DEFAULT 0,
  streak INT DEFAULT 0,
  last_daily_date VARCHAR(20),
  -- Matchmaking fields (Sin Seh matching + chat)
  intent VARCHAR(30),
  offerings JSONB DEFAULT '[]',
  availability JSONB DEFAULT '[]',
  formats JSONB DEFAULT '[]',
  region VARCHAR(30),
  interests JSONB DEFAULT '[]',
  proficiency VARCHAR(30),
  bio TEXT,
  huay_kuan VARCHAR(50),
  verified BOOLEAN DEFAULT false,
  -- Language Custodian program
  custodian_dialects JSONB DEFAULT '[]',
  -- Account types (admin console)
  account_type VARCHAR(20) DEFAULT 'user',
  deactivated BOOLEAN DEFAULT false,
  -- Community Pulse
  heritage_story TEXT,
  leaderboard_opt_out BOOLEAN DEFAULT false,
  -- Notifications (see push_subscriptions & expo_push_tokens)
  notify_streak BOOLEAN NOT NULL DEFAULT true,
  notify_messages BOOLEAN NOT NULL DEFAULT true,
  -- Sign in with Apple subject ID (iOS native app)
  apple_sub VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Connections Table
CREATE TABLE connections (
  id SERIAL PRIMARY KEY,
  requester_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending',
  message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(requester_id, receiver_id)
);

-- Messages Table (conversation = connection)
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  connection_id INT NOT NULL REFERENCES connections(id) ON DELETE CASCADE,
  sender_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(20) DEFAULT 'text',
  body TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP
);

-- Contributions Table (Language Custodian program — corrections, new words,
-- usage examples, error flags; polymorphic via type + payload)
CREATE TABLE contributions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL,
  word_id VARCHAR(64),
  dialect VARCHAR(50) NOT NULL,
  payload JSONB DEFAULT '{}',
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  reviewer_id INT REFERENCES users(id),
  review_note TEXT,
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Word Variants Table (accepted overlay — variants coexist, never replace
-- the original; denormalized so the public read is a trivial scan)
CREATE TABLE word_variants (
  id SERIAL PRIMARY KEY,
  contribution_id INT UNIQUE REFERENCES contributions(id) ON DELETE SET NULL,
  word_id VARCHAR(64),
  dialect VARCHAR(50) NOT NULL,
  variant_type VARCHAR(30) NOT NULL,
  payload JSONB DEFAULT '{}',
  contributor_name VARCHAR(200),
  context_note TEXT,
  -- Set once the community upvotes this variant to a net score of +1 or
  -- more, at which point the submitter's XP is credited (see
  -- api/recordings/vote/route.js). Acts as the idempotency guard for that
  -- one-time award — new_word/error_flag are still XP'd on custodian accept.
  xp_awarded BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Custodian Applications Table (owner approves by setting users.custodian_dialects)
CREATE TABLE custodian_applications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  dialects JSONB DEFAULT '[]',
  background TEXT,
  credentials TEXT,
  huay_kuan VARCHAR(100),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audio Clips Table (community pronunciation recordings — base64, kept out
-- of the contributions/word_variants JSONB payloads since those ride bulk
-- public endpoints; payload only ever references the clip id)
CREATE TABLE audio_clips (
  id SERIAL PRIMARY KEY,
  contribution_id INT REFERENCES contributions(id) ON DELETE CASCADE,
  mime_type VARCHAR(50) NOT NULL,
  data TEXT NOT NULL,
  duration_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Per-event XP log — powers the weekly leaderboard (users.xp stays the
-- single running total used everywhere else; this is additive).
CREATE TABLE xp_events (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  amount INT NOT NULL,
  source VARCHAR(40),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Word-level community discussion threads, anchored to dictionary words.
CREATE TABLE word_comments (
  id SERIAL PRIMARY KEY,
  word_id VARCHAR(64) NOT NULL,
  dialect VARCHAR(50),
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Up/down votes on pronunciation recordings (word_variants rows of
-- variant_type = 'pronunciation'), so the community can gauge which
-- recording is most accurate by weight of numbers.
CREATE TABLE recording_votes (
  id SERIAL PRIMARY KEY,
  variant_id INT NOT NULL REFERENCES word_variants(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value SMALLINT NOT NULL CHECK (value IN (-1, 1)),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(variant_id, user_id)
);

-- Saved/bookmarked dictionary entries, anchored the same way as comments —
-- word_id covers real dictionary words, static lesson phrases, and
-- community new-words alike.
CREATE TABLE bookmarks (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id VARCHAR(64) NOT NULL,
  dialect VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, word_id)
);

-- Create indexes for better query performance
CREATE INDEX idx_users_dialect_group ON users(dialect_group);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_connections_requester ON connections(requester_id);
CREATE INDEX idx_connections_receiver ON connections(receiver_id);
CREATE INDEX idx_connections_status ON connections(status);
CREATE INDEX idx_messages_connection ON messages(connection_id, id);
CREATE INDEX idx_messages_unread ON messages(connection_id, read_at) WHERE read_at IS NULL;
CREATE INDEX idx_contributions_status_dialect ON contributions(status, dialect);
CREATE INDEX idx_contributions_user ON contributions(user_id);
CREATE INDEX idx_contributions_word ON contributions(word_id);
CREATE INDEX idx_word_variants_word ON word_variants(word_id);
CREATE INDEX idx_audio_clips_contribution ON audio_clips(contribution_id);
CREATE INDEX idx_xp_events_user_time ON xp_events(user_id, created_at);
CREATE INDEX idx_xp_events_time ON xp_events(created_at);
CREATE INDEX idx_word_comments_word ON word_comments(word_id);
CREATE INDEX idx_recording_votes_variant ON recording_votes(variant_id);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX idx_bookmarks_word ON bookmarks(word_id);
CREATE INDEX idx_word_comments_user_time ON word_comments(user_id, created_at DESC);
CREATE INDEX idx_contributions_time ON contributions(created_at);
CREATE INDEX idx_contributions_status_time ON contributions(status, created_at);
CREATE INDEX idx_word_variants_time ON word_variants(created_at);
CREATE INDEX idx_users_time ON users(created_at DESC);
CREATE INDEX idx_recording_votes_user ON recording_votes(user_id);
CREATE INDEX idx_connections_updated ON connections(updated_at);
CREATE INDEX idx_custodian_applications_status ON custodian_applications(status);

-- Devices subscribed to push notifications
CREATE TABLE push_subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent VARCHAR(300),
  created_at TIMESTAMPTZ DEFAULT now(),
  last_success_at TIMESTAMPTZ
);
CREATE INDEX idx_push_subscriptions_user ON push_subscriptions(user_id);

-- Native mobile devices subscribed via Expo Push Service (APNs / FCM)
CREATE TABLE expo_push_tokens (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  platform VARCHAR(20),
  device_name VARCHAR(200),
  created_at TIMESTAMPTZ DEFAULT now(),
  last_success_at TIMESTAMPTZ
);
CREATE INDEX idx_expo_push_tokens_user ON expo_push_tokens(user_id);
