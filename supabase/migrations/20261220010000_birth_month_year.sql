-- Neutral age screen (Google Play Families policy; owner decision via the GM,
-- 2026-12-20). We keep the birth month and year only, never the day.
-- Members who joined earlier are asked once on their next visit; until then
-- the site treats their age as unknown (falling back to the old `age` field
-- where they typed one).

BEGIN;
ALTER TABLE users ADD COLUMN IF NOT EXISTS birth_year SMALLINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS birth_month SMALLINT
  CHECK (birth_month BETWEEN 1 AND 12);
COMMIT;
