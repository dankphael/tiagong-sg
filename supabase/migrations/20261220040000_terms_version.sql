-- Which version of the terms of use (/terms) a member agreed to, and when.
-- Set by the one-time "I agree" step before a first comment, contribution,
-- connection request or message (with guidelines_accepted_at from
-- 20261220020000_reports_blocks_guidelines.sql). A member is asked again
-- when src/lib/terms.js TERMS_VERSION changes. Safe to run twice. Not
-- applied: the owner applies it, after 20261220020000.
ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_version VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;
