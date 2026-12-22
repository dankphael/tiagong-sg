-- Run once the NEW site is live again after a rollback. Undoes
-- hold-before-rollback.sql. Safe to run again.
BEGIN;
UPDATE contributions SET status = 'pending' WHERE status = 'hold_pending';
UPDATE contributions SET status = 'accepted' WHERE status = 'hold_accepted';
CREATE TABLE IF NOT EXISTS rollback_messages (id INT PRIMARY KEY, body TEXT, metadata JSONB);
UPDATE messages m SET body = r.body, metadata = r.metadata FROM rollback_messages r WHERE r.id = m.id;
DROP TABLE rollback_messages;
COMMIT;
