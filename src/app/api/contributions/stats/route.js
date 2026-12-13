import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { weekStartUtc } from '@/lib/sgWeek';

// GET — the caller's contributor standing for the Contribute page:
// lifetime and this-week contribution XP (for the rank and the weekly
// board), recordings this week (for the weekly goal) and "right away" XP
// used in the last 24 hours (for the daily cap).
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const weekStart = weekStartUtc(0).toISOString();
    const [xp, recordings] = await Promise.all([
      query(
        `SELECT COALESCE(SUM(amount), 0)::int AS lifetime,
                COALESCE(SUM(amount) FILTER (WHERE created_at >= $2), 0)::int AS week,
                COALESCE(SUM(amount) FILTER (WHERE source LIKE 'contrib_submit:%' AND created_at > now() - interval '24 hours'), 0)::int AS today_submit
         FROM xp_events WHERE user_id = $1 AND source LIKE 'contrib%'`,
        [decoded.userId, weekStart]
      ),
      query(
        `SELECT COUNT(*)::int AS n FROM contributions
         WHERE user_id = $1 AND created_at >= $2 AND status IN ('published', 'accepted')
           AND (type = 'pronunciation_audio' OR (type = 'new_word' AND payload ? 'audioClipId'))`,
        [decoded.userId, weekStart]
      ),
    ]);
    const row = xp.rows[0];
    return Response.json({
      lifetimeXp: row.lifetime,
      weekXp: row.week,
      todaySubmitXp: row.today_submit,
      weekRecordings: recordings.rows[0].n,
    }, { status: 200, headers: { 'Cache-Control': 'private, no-store' } });
  } catch (err) {
    console.error('Error fetching contribution stats:', err);
    return Response.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
