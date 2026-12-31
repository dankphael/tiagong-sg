import { query } from '@/lib/db';
import { memberRef } from '@/lib/memberCode';
import { creditColumns, publicName, linksToProfile } from '@/lib/publicName';

const TOP_LIMIT = 10;

// GET — All-Time Top Contributors: top 10 active members ranked by total
// public contributions (word_variants rows: recordings, new words, examples,
// corrections, interpretations). Respects leaderboard_opt_out and public-credit
// name settings; family-link clips count for the maker only if credited.
export async function GET() {
  try {
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name,
              ${creditColumns('u', { grouped: true })},
              COUNT(wv.id)::int AS contributions,
              MIN(wv.created_at) AS first_at
       FROM word_variants wv
       JOIN contributions c ON c.id = wv.contribution_id
       JOIN users u ON u.id = c.user_id
       LEFT JOIN family_links fl ON fl.id = c.family_link_id
       WHERE NOT COALESCE(u.deactivated, false)
         AND NOT COALESCE(u.leaderboard_opt_out, false)
         AND (COALESCE(c.payload->>'source', '') <> 'family_link' OR fl.credit_maker)
       GROUP BY u.id
       ORDER BY contributions DESC, first_at ASC
       LIMIT ${TOP_LIMIT}`
    );
    const founders = result.rows.map(r => ({
      userId: linksToProfile(r) ? memberRef(r.id, false) : null,
      name: publicName(r, 'A contributor'),
      count: Number(r.contributions || 0),
      at: r.first_at,
    }));
    return Response.json({ places: TOP_LIMIT, founders }, {
      headers: { 'Cache-Control': 'public, max-age=60' },
    });
  } catch (error) {
    console.error('Error fetching top contributors:', error);
    return Response.json({ error: 'Failed to fetch top contributors' }, { status: 500 });
  }
}
