-- Migration day, group 1: elder-first (#75, #93)
-- Generated from the PR branches by the CTO (see ops/tech/migration-day.md).
-- Every statement is safe to run twice. Run it in the Supabase SQL editor.

-- ===== 20261220020000_reports_blocks_guidelines.sql =====
-- Report, block and the community-guidelines step (Google Play user-generated
-- content policy; ops/community/moderation-gaps.md items 1, 3, 5 and 7).
-- Safe to run twice. Not applied: the owner applies it before merging.

-- A member reports a comment, a published contribution (variant), a chat
-- or another member. snapshot keeps the reported text as it was, so the
-- admin still sees it if the author edits or deletes it.
CREATE TABLE IF NOT EXISTS reports (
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
CREATE INDEX IF NOT EXISTS idx_reports_open ON reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_reporter_time ON reports(reporter_id, created_at);
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- blocker_id has blocked blocked_id. Either direction stops requests,
-- messages and Find people between the two.
CREATE TABLE IF NOT EXISTS blocks (
  blocker_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);
CREATE INDEX IF NOT EXISTS idx_blocks_blocked ON blocks(blocked_id);
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;

-- When the member agreed to the community guidelines and safety reminder,
-- asked once before their first comment, contribution, request or message.
ALTER TABLE users ADD COLUMN IF NOT EXISTS guidelines_accepted_at TIMESTAMP;

-- An admin can take down one message after a report ("Message removed").
ALTER TABLE messages ADD COLUMN IF NOT EXISTS removed_at TIMESTAMP;

-- ===== 20261220040000_terms_version.sql =====
-- Which version of the terms of use (/terms) a member agreed to, and when.
-- Set by the one-time "I agree" step before a first comment, contribution,
-- connection request or message (with guidelines_accepted_at from
-- 20261220020000_reports_blocks_guidelines.sql). A member is asked again
-- when src/lib/terms.js TERMS_VERSION changes. Safe to run twice. Not
-- applied: the owner applies it, after 20261220020000.
ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_version VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;
