-- Undo group 2 (#37, #36, #54, #65). Revert those PRs' code FIRST.
-- DELETES DATA: referral counts and the birth month/year answers.
BEGIN;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS birth_month;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS birth_year;
-- #54: back to the original foreign key (a reviewer can't then be deleted).
ALTER TABLE IF EXISTS contributions DROP CONSTRAINT IF EXISTS contributions_reviewer_id_fkey;
ALTER TABLE IF EXISTS contributions ADD CONSTRAINT contributions_reviewer_id_fkey
  FOREIGN KEY (reviewer_id) REFERENCES users(id);
DROP TABLE IF EXISTS referral_daily;
ALTER TABLE IF EXISTS push_subscriptions DISABLE ROW LEVEL SECURITY;
COMMIT;
