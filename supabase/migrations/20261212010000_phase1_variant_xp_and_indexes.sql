-- Phase 1: schema the August branch needs. It used to run on every cold start
-- from src/instrumentation.js; it now lives here and is applied once.

BEGIN;

-- One-time XP award flag for community variants (see api/recordings/vote).
ALTER TABLE word_variants ADD COLUMN IF NOT EXISTS xp_awarded BOOLEAN DEFAULT false;

-- Indexes for the community feed, leaderboard and admin queries.
CREATE INDEX IF NOT EXISTS idx_word_comments_user_time ON word_comments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contributions_time ON contributions(created_at);
CREATE INDEX IF NOT EXISTS idx_contributions_status_time ON contributions(status, created_at);
CREATE INDEX IF NOT EXISTS idx_word_variants_time ON word_variants(created_at);
CREATE INDEX IF NOT EXISTS idx_users_time ON users(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recording_votes_user ON recording_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_connections_updated ON connections(updated_at);
CREATE INDEX IF NOT EXISTS idx_custodian_applications_status ON custodian_applications(status);

COMMIT;
