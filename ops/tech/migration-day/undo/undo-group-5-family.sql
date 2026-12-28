-- Undo group 5 (#110, #115, #121). Revert #110 and everything stacked on it FIRST.
-- DELETES DATA: every family link and every guest recording (approved ones too:
-- their public variants are removed). Family clips stay, as the maker's.
BEGIN;
ALTER TABLE IF EXISTS family_links DROP COLUMN IF EXISTS credit_place;
-- #115: guest clips have no owner, so they go before user_id is required again.
DELETE FROM word_variants WHERE contribution_id IN (SELECT id FROM contributions WHERE user_id IS NULL);
DELETE FROM audio_clips WHERE contribution_id IN (SELECT id FROM contributions WHERE user_id IS NULL);
DELETE FROM contributions WHERE user_id IS NULL;
ALTER TABLE IF EXISTS contributions DROP CONSTRAINT IF EXISTS contributions_owner_or_guest;
ALTER TABLE IF EXISTS contributions ALTER COLUMN user_id SET NOT NULL;
-- #110
DROP INDEX IF EXISTS idx_contributions_family_link;
ALTER TABLE IF EXISTS contributions DROP COLUMN IF EXISTS family_link_id;
DROP TABLE IF EXISTS family_links;
COMMIT;
