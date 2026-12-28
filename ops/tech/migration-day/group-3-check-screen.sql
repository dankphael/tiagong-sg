-- Migration day, group 3: word-check screen (#83)
-- Generated from the PR branches by the CTO (see ops/tech/migration-day.md).
-- Every statement is safe to run twice. Run it in the Supabase SQL editor.

-- ===== 20261220030000_entry_reviews.sql =====
-- The word-check screen (/check): one row per answer, and the member's
-- "Can learners hear your voice?" choice. Plan: ops/tech/review-screen-plan.md
-- (PR #40). Safe to run twice. Not applied: the owner applies it.
--
-- Recordings made on the screen reuse contributions + audio_clips. A
-- recording whose maker said "No" to the voice question (or is under 18 or
-- of unknown age) is saved with contributions.status = 'review_only': no
-- word_variants row, so it's never public; api/audio/[id] already lets only
-- the maker, custodians of that dialect and admins hear non-public clips.

CREATE TABLE IF NOT EXISTS entry_reviews (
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
CREATE INDEX IF NOT EXISTS idx_entry_reviews_entry ON entry_reviews (entry_id, dialect);
CREATE INDEX IF NOT EXISTS idx_entry_reviews_reviewer_time ON entry_reviews (reviewer_id, created_at DESC);
ALTER TABLE entry_reviews ENABLE ROW LEVEL SECURITY;

ALTER TABLE users ADD COLUMN IF NOT EXISTS voice_public BOOLEAN;        -- null = not asked yet
ALTER TABLE users ADD COLUMN IF NOT EXISTS voice_consent_at TIMESTAMPTZ;
