-- Let a member delete their account (Google Play requirement) even if they
-- reviewed other people's contributions as a custodian. Today
-- contributions.reviewer_id has no ON DELETE rule, so deleting such a member
-- fails. The review decision stays; only who made it is cleared.

BEGIN;
ALTER TABLE contributions DROP CONSTRAINT IF EXISTS contributions_reviewer_id_fkey;
ALTER TABLE contributions
  ADD CONSTRAINT contributions_reviewer_id_fkey
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL;
COMMIT;
