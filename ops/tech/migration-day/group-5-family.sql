-- Migration day, group 5: family link and guest recording (#110, #115, #121)
-- Generated from the PR branches by the CTO (see ops/tech/migration-day.md).
-- Every statement is safe to run twice. Run it in the Supabase SQL editor.

-- ===== 20261221010000_family_links.sql =====
-- Family Recording Link (ops/tech/family-link.md, elder-first plan item 2).
-- A member makes a link; an older relative records words with no sign-in.
-- Each clip is a held ('pending') pronunciation_audio contribution owned
-- by the member, with family_link_id set. Nothing is public until an admin
-- or that dialect's custodian approves it.
-- Safe to run twice. Not applied: the owner applies it, after
-- 20261220030000_entry_reviews.sql (which adds the 'review_only' status).
CREATE TABLE IF NOT EXISTS family_links (
  id SERIAL PRIMARY KEY,
  token_hash CHAR(64) NOT NULL UNIQUE,          -- sha256 hex of the link's token; the token itself is never stored
  maker_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dialect VARCHAR(50) NOT NULL,
  label VARCHAR(40),                             -- the maker's private note ("Ah Ma"); never public
  word_ids TEXT[] NOT NULL,                      -- the words to record, fixed when made
  max_clips INT NOT NULL DEFAULT 40,
  credit_maker BOOLEAN NOT NULL DEFAULT false,   -- adult maker opted in to "{name}'s family"
  voice_public BOOLEAN,                          -- the speaker's answer: can learners hear it?
  consent_version VARCHAR(20),
  consent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  closed_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_family_links_maker ON family_links(maker_id);
ALTER TABLE family_links ENABLE ROW LEVEL SECURITY;

ALTER TABLE contributions ADD COLUMN IF NOT EXISTS family_link_id INT REFERENCES family_links(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_contributions_family_link ON contributions(family_link_id) WHERE family_link_id IS NOT NULL;

-- ===== 20261221020000_guest_recordings.sql =====
-- "Record 1 word" without signing in (elder-first plan item 3,
-- ops/tech/family-link.md "Guest recordings"). A guest's clip is a held
-- ('pending') pronunciation_audio contribution with no owner: user_id is
-- NULL and payload->>'source' = 'guest'. Nothing is public until an admin
-- or that dialect's custodian approves it. Every other contribution still
-- needs an owner (CHECK below).
-- Safe to run twice. Not applied: the owner applies it, after
-- 20261221010000_family_links.sql.
ALTER TABLE contributions ALTER COLUMN user_id DROP NOT NULL;
DO $$ BEGIN
  ALTER TABLE contributions ADD CONSTRAINT contributions_owner_or_guest
    CHECK (user_id IS NOT NULL OR COALESCE(payload->>'source', '') = 'guest');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ===== 20261221030000_family_link_place.sql =====
-- "Recorded at {place}" credit for a family link used at a centre session
-- (ops/community/review-queue-rules.md "Credit"; adult makers only).
-- A speaker's optional nickname is kept on each clip (payload.nickname),
-- reviewed with it, so it needs no column. Safe to run twice. Not
-- applied: the owner applies it, after 20261221010000_family_links.sql.
ALTER TABLE family_links ADD COLUMN IF NOT EXISTS credit_place VARCHAR(60);
