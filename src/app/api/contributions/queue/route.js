import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

// GET — pending contributions scoped to the caller's custodian dialects.
// LEFT JOIN: a guest's "Record 1 word" clip has no owner.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const userResult = await query(`SELECT custodian_dialects, account_type FROM users WHERE id = $1`, [decoded.userId]);
    const custodianDialects = userResult.rows[0]?.custodian_dialects || [];
    const isAdmin = userResult.rows[0]?.account_type === 'admin';
    if (!isAdmin && (!Array.isArray(custodianDialects) || custodianDialects.length === 0)) {
      return Response.json({ error: 'Not a Language Custodian' }, { status: 403 });
    }

    // Admins act as super-custodians and see every dialect's queue.
    // LEFT JOIN audio_clips for pronunciation_audio submissions' duration —
    // never selects the clip's base64 data itself (that stays behind /api/audio/[id]).
    const result = isAdmin
      ? await query(
          `SELECT c.id, c.type, c.word_id, c.dialect, c.payload, c.reason, c.status, c.created_at,
           u.first_name, u.last_name, ac.duration_ms
           FROM contributions c
           LEFT JOIN users u ON c.user_id = u.id
           LEFT JOIN audio_clips ac ON ac.contribution_id = c.id
           WHERE c.status = 'pending'
           ORDER BY c.created_at ASC`
        )
      : await query(
          `SELECT c.id, c.type, c.word_id, c.dialect, c.payload, c.reason, c.status, c.created_at,
           u.first_name, u.last_name, ac.duration_ms
           FROM contributions c
           LEFT JOIN users u ON c.user_id = u.id
           LEFT JOIN audio_clips ac ON ac.contribution_id = c.id
           WHERE c.status = 'pending' AND c.dialect = ANY($1::text[])
           ORDER BY c.created_at ASC`,
          [custodianDialects]
        );

    return Response.json(result.rows, { status: 200 });
  } catch (err) {
    console.error('Error fetching contribution queue:', err);
    return Response.json({ error: 'Failed to fetch queue' }, { status: 500 });
  }
}
