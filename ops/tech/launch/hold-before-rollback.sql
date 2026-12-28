-- Run in Supabase's SQL Editor BEFORE putting the old site back, and once more
-- straight after. Safe to run again. Deletes nothing; release-after-rollback.sql
-- puts everything back.
--
-- Why: the old code doesn't know about private recordings. Its checking page
-- lists family recordings whose speaker said No, and one Accept makes them
-- public. It also plays the private recording of an approved new word, and shows
-- chat messages an admin removed.
BEGIN;
UPDATE contributions SET status = 'hold_pending'
 WHERE status = 'pending'
   AND (family_link_id IS NOT NULL OR payload->>'source' = 'guest' OR payload->>'audioPrivate' = 'true');
-- The approved word itself stays public; only its private recording is held.
UPDATE contributions SET status = 'hold_accepted'
 WHERE status = 'accepted' AND payload->>'audioPrivate' = 'true';
CREATE TABLE IF NOT EXISTS rollback_messages (id INT PRIMARY KEY, body TEXT, metadata JSONB);
ALTER TABLE rollback_messages ENABLE ROW LEVEL SECURITY;
INSERT INTO rollback_messages SELECT id, body, metadata FROM messages WHERE removed_at IS NOT NULL
  ON CONFLICT (id) DO NOTHING;
UPDATE messages SET body = 'Message removed', metadata = '{}'::jsonb WHERE id IN (SELECT id FROM rollback_messages);
COMMIT;
SELECT (SELECT COUNT(*) FROM contributions WHERE status IN ('hold_pending', 'hold_accepted')) AS recordings_held,
       (SELECT COUNT(*) FROM rollback_messages) AS messages_held;
