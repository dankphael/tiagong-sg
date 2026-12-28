-- Undo group 4 (#117/#128). Revert that code FIRST.
-- DELETES DATA: members' credit choices and aliases.
BEGIN;
ALTER TABLE IF EXISTS users DROP CONSTRAINT IF EXISTS users_credit_name_mode_check;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS credit_alias;
ALTER TABLE IF EXISTS users DROP COLUMN IF EXISTS credit_name_mode;
COMMIT;
