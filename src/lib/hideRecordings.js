// Makes all of a member's own recordings private, when they change "Can
// everyone hear your voice?" to No. The recordings stay with the people
// checking words, like any other No recording, and never become public again
// (voice.js). Not their family links' clips: those are other people's
// voices, each with its speaker's own answer. XP already earned is kept.
// Takes a transaction client; returns how many were public.
export async function hideRecordings(client, userId) {
  const own = `SELECT ac.id FROM audio_clips ac JOIN contributions c ON c.id = ac.contribution_id
                WHERE c.user_id = $1 AND c.family_link_id IS NULL`;
  // The public rows, including the second one an approved new word gives its
  // own recording (contributions/[id]/review). The word itself stays.
  const gone = await client.query(
    `DELETE FROM word_variants WHERE variant_type = 'pronunciation'
        AND payload->>'audioClipId' IN (SELECT id::text FROM (${own}) o)`, [userId]);
  await client.query(
    `UPDATE word_variants SET payload = payload - 'audioClipId' WHERE variant_type = 'new_word'
        AND payload->>'audioClipId' IN (SELECT id::text FROM (${own}) o)`, [userId]);
  await client.query(
    `UPDATE contributions SET status = 'review_only', updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1 AND family_link_id IS NULL AND type = 'pronunciation_audio' AND status IN ('published', 'accepted')`, [userId]);
  await client.query(
    `UPDATE contributions SET payload = payload || '{"audioPrivate": true}'::jsonb
      WHERE user_id = $1 AND type = 'new_word' AND payload ? 'audioClipId'`, [userId]);
  return gone.rowCount;
}

// How many of a member's own recordings anyone can hear right now.
export async function publicRecordings(client, userId) {
  const { rows } = await client.query(
    `SELECT COUNT(DISTINCT payload->>'audioClipId')::int AS n FROM word_variants
      WHERE payload->>'audioClipId' IN (
        SELECT ac.id::text FROM audio_clips ac JOIN contributions c ON c.id = ac.contribution_id
         WHERE c.user_id = $1 AND c.family_link_id IS NULL)`, [userId]);
  return rows[0].n;
}
