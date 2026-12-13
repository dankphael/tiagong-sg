-- Contribution XP rows name their contribution in `source`
-- ("contrib_submit:123"; see src/lib/contribXp.js). Payouts, clawbacks and
-- the Builders board look rows up by source, so index it. Optional for
-- correctness (the code works without it), there for speed as the table grows.

BEGIN;

CREATE INDEX IF NOT EXISTS idx_xp_events_source ON xp_events(source text_pattern_ops);
CREATE INDEX IF NOT EXISTS idx_xp_events_user_source ON xp_events(user_id, source text_pattern_ops);

COMMIT;
