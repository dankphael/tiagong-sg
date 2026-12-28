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
