-- Undo group 1 (#75, #93). Revert those PRs' code FIRST: the site reads these.
-- DELETES DATA: every report, block and the guidelines/terms acceptance times.
BEGIN;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS terms_accepted_at;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS terms_version;
ALTER TABLE IF EXISTS messages DROP COLUMN IF EXISTS removed_at;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS guidelines_accepted_at;
DROP TABLE IF EXISTS blocks;
DROP TABLE IF EXISTS reports;
COMMIT;
