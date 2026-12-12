-- Phase 0: create the tables the app already queries but production never got.
-- Definitions match src/app/api/init-db/route.js. Without them, bookmarks,
-- recording votes and /api/contributions/overlay all return 500.

BEGIN;

CREATE TABLE IF NOT EXISTS recording_votes (
  id SERIAL PRIMARY KEY,
  variant_id INT NOT NULL REFERENCES word_variants(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value SMALLINT NOT NULL CHECK (value IN (-1, 1)),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(variant_id, user_id)
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id VARCHAR(64) NOT NULL,
  dialect VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, word_id)
);

CREATE INDEX IF NOT EXISTS idx_recording_votes_variant ON recording_votes(variant_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_word ON bookmarks(word_id);

-- Same posture as every other table: the app connects as the postgres role,
-- and RLS with no policies keeps the public anon key from reading anything.
ALTER TABLE recording_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- An orphan "votes" table that no code references. Drop it only if empty.
DO $$
BEGIN
  IF to_regclass('public.votes') IS NOT NULL THEN
    IF (SELECT count(*) FROM public.votes) > 0 THEN
      RAISE EXCEPTION 'public.votes is not empty; refusing to drop';
    END IF;
    DROP TABLE public.votes;
  END IF;
END $$;

COMMIT;
