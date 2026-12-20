-- Undo group 3 (#83). Revert #83, #87, #94 (and the family stack on top) FIRST.
-- Undo group 5 first if it was applied: family clips use 'review_only'.
-- DELETES DATA: every word-check answer and members' voice choices.
-- Contributions left at 'review_only' are set back to 'pending' for review.
BEGIN;
UPDATE contributions SET status = 'pending' WHERE status = 'review_only';
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS voice_consent_at;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS voice_public;
DROP TABLE IF EXISTS entry_reviews;
COMMIT;
