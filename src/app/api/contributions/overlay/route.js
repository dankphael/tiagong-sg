import { query } from '@/lib/db';
import { creditColumns, publicName, linksToProfile } from '@/lib/publicName';

// GET — public overlay of published/accepted community variants, merged
// client-side over public/dictionary.json. Grouped by word_id; entries with
// a null word_id are new words. Every variant carries an aggregate up/down
// tally and score — not just recordings — since the community's votes now
// decide what's shown for every contribution type (see
// api/recordings/vote/route.js).
export async function GET() {
  try {
    const result = await query(
      `SELECT wv.id, wv.contribution_id, wv.word_id, wv.dialect, wv.variant_type, wv.payload, wv.contributor_name, wv.context_note, wv.created_at,
              COALESCE(rv.up, 0) AS up, COALESCE(rv.down, 0) AS down, c.user_id AS contributor_id,
              u.id AS member_id, u.first_name, u.last_name, ${creditColumns('u')}
       FROM word_variants wv
       LEFT JOIN contributions c ON c.id = wv.contribution_id
       LEFT JOIN users u ON u.id = c.user_id
       LEFT JOIN (
         SELECT variant_id,
                COUNT(*) FILTER (WHERE value = 1) AS up,
                COUNT(*) FILTER (WHERE value = -1) AS down
         FROM recording_votes GROUP BY variant_id
       ) rv ON rv.variant_id = wv.id
       ORDER BY wv.created_at ASC`
    );

    const variants = {};
    const newWords = [];
    for (const row of result.rows) {
      // Credit shows the member's current choice (first name, full name,
      // nickname or no name), not the name saved at the time; no member link
      // for a nickname or no name. The raw name fields don't leave the server.
      if (row.member_id) {
        row.contributor_name = publicName(row, 'a contributor');
        if (!linksToProfile(row)) row.contributor_id = null;
      } else if (!row.contribution_id) {
        // The member's account is gone: don't show the name saved back then.
        row.contributor_name = 'a contributor';
      }
      delete row.contribution_id;
      delete row.member_id; delete row.first_name; delete row.last_name;
      delete row.credit_name_mode; delete row.credit_alias;
      row.up = Number(row.up);
      row.down = Number(row.down);
      row.score = row.up - row.down;
      if (row.word_id) {
        if (!variants[row.word_id]) variants[row.word_id] = [];
        variants[row.word_id].push(row);
      } else {
        newWords.push(row);
      }
    }
    for (const wordId of Object.keys(variants)) {
      variants[wordId].sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    return Response.json({ variants, newWords }, {
      status: 200,
      // Short TTL — most contribution types now publish instantly (see
      // api/contributions/route.js), and a submitter should see their own
      // work land without waiting minutes for a stale cache to expire.
      headers: { 'Cache-Control': 'public, max-age=30' },
    });
  } catch (error) {
    console.error('Error fetching overlay:', error);
    return Response.json({ error: 'Failed to fetch overlay' }, { status: 500 });
  }
}
