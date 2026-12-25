-- Undo group 6. Revert #131's code FIRST. Run before undoing group 2.
-- DELETES DATA: the recording counts per link label.
ALTER TABLE IF EXISTS referral_daily DROP COLUMN IF EXISTS recordings;
