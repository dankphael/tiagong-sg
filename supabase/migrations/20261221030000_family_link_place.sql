-- "Recorded at {place}" credit for a family link used at a centre session
-- (ops/community/review-queue-rules.md "Credit"; adult makers only).
-- A speaker's optional nickname is kept on each clip (payload.nickname),
-- reviewed with it, so it needs no column. Safe to run twice. Not
-- applied: the owner applies it, after 20261221010000_family_links.sql.
ALTER TABLE family_links ADD COLUMN IF NOT EXISTS credit_place VARCHAR(60);
