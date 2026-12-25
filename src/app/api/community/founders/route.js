import { query } from '@/lib/db';
import { memberRef } from '@/lib/memberCode';
import { creditColumns, publicName, linksToProfile } from '@/lib/publicName';

const FOUNDING_PLACES = 10;

// GET — the Founding Contributors: the first 10 members with at least one
// public recording (word_variants rows only exist for accepted or
// published contributions), in the order their first recording landed.
// One place per person; the place is permanent, the name shown follows the
// member's public-credit setting. A family-link recording counts for the
// link maker only if they chose "{name}'s family" as its credit.
export async function GET() {
  try {
    const result = await query(
      `SELECT u.id, u.first_name, u.last_name, COALESCE(u.deactivated, false) AS deactivated, ${creditColumns('u', { grouped: true })}, MIN(wv.created_at) AS first_at
       FROM word_variants wv
       JOIN contributions c ON c.id = wv.contribution_id
       JOIN users u ON u.id = c.user_id
       LEFT JOIN family_links fl ON fl.id = c.family_link_id
       WHERE wv.variant_type = 'pronunciation'
         AND (COALESCE(c.payload->>'source', '') <> 'family_link' OR fl.credit_maker)
       GROUP BY u.id
       ORDER BY first_at ASC
       LIMIT ${FOUNDING_PLACES}`
    );
    const founders = result.rows.map(r => ({
      // A closed account keeps its place, without a name.
      userId: !r.deactivated && linksToProfile(r) ? memberRef(r.id, false) : null,
      name: r.deactivated ? 'A contributor' : publicName(r, 'A contributor'),
      at: r.first_at,
    }));
    return Response.json({ places: FOUNDING_PLACES, founders }, {
      headers: { 'Cache-Control': 'public, max-age=60' },
    });
  } catch (error) {
    console.error('Error fetching founders:', error);
    return Response.json({ error: 'Failed to fetch founders' }, { status: 500 });
  }
}
