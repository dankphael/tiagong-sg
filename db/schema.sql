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
  credit_name_mode TEXT NOT NULL DEFAULT 'first' CHECK (credit_name_mode IN ('first', 'full', 'alias', 'none')),
  credit_alias VARCHAR(40),
  -- Notifications (see push_subscriptions & expo_push_tokens)
  notify_streak BOOLEAN NOT NULL DEFAULT true,
  notify_messages BOOLEAN NOT NULL DEFAULT true,
  -- Sign in with Apple subject ID (iOS native app)
  apple_sub VARCHAR(255) UNIQUE,
  -- neutral age screen: month and year only (migration 20261220010000)
  birth_year SMALLINT,
  birth_month SMALLINT CHECK (birth_month BETWEEN 1 AND 12),
  -- Agreed to the community guidelines + safety reminder (asked once,
  -- before the first comment, contribution, request or message)
  guidelines_accepted_at TIMESTAMP,
  -- Terms of use version agreed to (src/lib/terms.js) and when
  terms_version VARCHAR(20),
  terms_accepted_at TIMESTAMP,
  -- Word-check screen: "Can learners hear your voice?" (null = not asked)
  voice_public BOOLEAN,
  voice_consent_at TIMESTAMPTZ,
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
  read_at TIMESTAMP,
  removed_at TIMESTAMP -- taken down by an admin after a report
);

-- Contributions Table (Language Custodian program — corrections, new words,
-- usage examples, error flags; polymorphic via type + payload)
CREATE TABLE contributions (
  id SERIAL PRIMARY KEY,
  -- NULL only for a guest's "Record 1 word" clip (payload source 'guest')
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL,
  word_id VARCHAR(64),
  dialect VARCHAR(50) NOT NULL,
  payload JSONB DEFAULT '{}',
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending',
  reviewer_id INT REFERENCES users(id) ON DELETE SET NULL,
  review_note TEXT,
  reviewed_at TIMESTAMP,
  -- Set for a clip recorded through a Family Recording Link (family_links)
  family_link_id INT,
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

-- Optional photos attached to new_word contributions (base64, served via /api/photo/[id]
-- only after a custodian accepts the word)
CREATE TABLE word_photos (
  id SERIAL PRIMARY KEY,
  contribution_id INT NOT NULL REFERENCES contributions(id) ON DELETE CASCADE,
  mime_type VARCHAR(50) NOT NULL,
  data TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_word_photos_contribution ON word_photos(contribution_id);
ALTER TABLE word_photos ENABLE ROW LEVEL SECURITY;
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
ALTER TABLE expo_push_tokens ENABLE ROW LEVEL SECURITY;

-- A member reports a comment, a published contribution (variant), a chat
-- or another member. snapshot keeps the reported text as it was, so the
-- admin still sees it if the author edits or deletes it.
CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  reporter_id INT REFERENCES users(id) ON DELETE SET NULL,
  target_type VARCHAR(20) NOT NULL CHECK (target_type IN ('comment', 'variant', 'chat', 'user')),
  target_id INT NOT NULL,
  target_user_id INT REFERENCES users(id) ON DELETE SET NULL,
  reason VARCHAR(30) NOT NULL CHECK (reason IN ('child_safety', 'harassment', 'inappropriate', 'personal_info', 'spam', 'other')),
  note TEXT,
  snapshot TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'dismissed', 'actioned')),
  resolved_by INT REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_reports_open ON reports(status, created_at DESC);
CREATE INDEX idx_reports_reporter_time ON reports(reporter_id, created_at);
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- blocker_id has blocked blocked_id. Either direction stops requests,
-- messages and Find people between the two.
CREATE TABLE blocks (
  blocker_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
CREATE INDEX idx_blocks_blocked ON blocks(blocked_id);
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
-- Word-check answers (see migration 20261220030000_entry_reviews.sql)
CREATE TABLE entry_reviews (
  id SERIAL PRIMARY KEY,
  entry_id VARCHAR(64) NOT NULL,              -- dictionary.json "id"
  entry_hash CHAR(16) NOT NULL,               -- fingerprint of characters + spelling + meaning when answered
  dialect VARCHAR(50) NOT NULL,
  reviewer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  screen VARCHAR(10) NOT NULL DEFAULT 'family' CHECK (screen IN ('family', 'full')),
  counted BOOLEAN NOT NULL,                   -- reviewer was a custodian of this dialect when answering
  heard_contribution_id INT REFERENCES contributions(id) ON DELETE SET NULL, -- the recording they listened to
  heard_other BOOLEAN NOT NULL DEFAULT false, -- ...and it was someone else's
  answer VARCHAR(12) NOT NULL CHECK (answer IN ('correct', 'not_quite', 'dont_know')),
  problem VARCHAR(10) CHECK (problem IN ('word', 'sound', 'meaning')),
  others_say_it_too BOOLEAN,
  recording_id INT REFERENCES contributions(id) ON DELETE SET NULL,
  covers TEXT[] NOT NULL DEFAULT '{}',        -- word, meaning, sound, spelling
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_entry_reviews_entry ON entry_reviews (entry_id, dialect);
CREATE INDEX idx_entry_reviews_reviewer_time ON entry_reviews (reviewer_id, created_at DESC);
ALTER TABLE entry_reviews ENABLE ROW LEVEL SECURITY;

-- Family Recording Links (ops/tech/family-link.md): a member makes a link,
-- an older relative records with no sign-in, clips held for review.
CREATE TABLE family_links (
  id SERIAL PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,
  maker_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dialect VARCHAR(50) NOT NULL,
  label VARCHAR(40),
  word_ids TEXT[] NOT NULL,
  max_clips INT NOT NULL DEFAULT 40,
  credit_maker BOOLEAN NOT NULL DEFAULT false,
  credit_place VARCHAR(60),
  voice_public BOOLEAN,
  consent_version VARCHAR(20),
  consent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  closed_at TIMESTAMP
);
CREATE INDEX idx_family_links_maker ON family_links(maker_id);
ALTER TABLE contributions ADD CONSTRAINT contributions_family_link_fk
  FOREIGN KEY (family_link_id) REFERENCES family_links(id) ON DELETE SET NULL;
CREATE INDEX idx_contributions_family_link ON contributions(family_link_id) WHERE family_link_id IS NOT NULL;
ALTER TABLE contributions ADD CONSTRAINT contributions_owner_or_guest
  CHECK (user_id IS NOT NULL OR COALESCE(payload->>'source', '') = 'guest');

-- Private referral count: daily totals per link label (?from=ig etc.), no
-- personal data. See supabase/migrations/20261219120000_referral_counts.sql.
CREATE TABLE referral_daily (
  day DATE NOT NULL,
  label VARCHAR(20) NOT NULL,
  visits INT NOT NULL DEFAULT 0,
  signups INT NOT NULL DEFAULT 0,
  recordings INT NOT NULL DEFAULT 0,
  PRIMARY KEY (day, label)
);
