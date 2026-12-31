import { isSprintId } from "@/lib/sprint";
import { entryIds, listWordIds } from "@/lib/sprintVoices";

// Every word_id that represents the same word listing in a given dialect
// (e.g. a 100-word sprint card and its mapped dictionary / merged lesson IDs).
export function equivalentWordIds(dialect, wordId) {
  if (!wordId) return [];
  const ids = isSprintId(wordId) ? listWordIds(dialect, wordId) : entryIds(dialect, wordId);
  return [...new Set([wordId, ...ids])];
}

// Finds a member's own active audio recording for this word listing (excluding
// rejected clips and family-link clips recorded by relatives).
export async function findExistingRecording(queryFn, userId, dialect, wordId) {
  const ids = equivalentWordIds(dialect, wordId);
  if (!ids.length) return null;
  const result = await queryFn(
    `SELECT c.id, c.word_id, c.dialect, c.status, c.created_at,
            COALESCE(NULLIF(c.payload->>'audioClipId', '')::int, ac.id) AS audio_clip_id,
            ac.duration_ms
       FROM contributions c
       LEFT JOIN audio_clips ac ON ac.contribution_id = c.id
      WHERE c.user_id = $1
        AND c.type = 'pronunciation_audio'
        AND c.dialect = $2
        AND c.word_id = ANY($3::text[])
        AND c.family_link_id IS NULL
        AND c.status IN ('published', 'accepted', 'pending', 'review_only')
      ORDER BY c.created_at DESC
      LIMIT 1`,
    [userId, dialect, ids]
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    wordId: row.word_id,
    dialect: row.dialect,
    status: row.status,
    audioClipId: row.audio_clip_id || null,
    durationMs: row.duration_ms || null,
    createdAt: row.created_at,
  };
}

export const ALREADY_RECORDED_MESSAGE =
  "You have already submitted a recording for this word. Delete your existing recording first if you want to record it again.";
