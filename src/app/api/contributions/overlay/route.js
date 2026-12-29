import dictionary from '../../../../../public/dictionary.json';
import { query } from '@/lib/db';
import { countRecorded } from '@/lib/recordedCount';
import { shareMergedVariants } from '@/lib/mergedWords';
import { withListVoices } from '@/lib/sprintVoices';
import { memberRef } from '@/lib/memberCode';
import { creditColumns } from '@/lib/publicName';
import { publicCredit } from '@/lib/publicCredit';
import { hasActiveSession, sessionCacheHeaders } from '@/lib/auth';

// GET — public overlay of published/accepted community variants, merged
// client-side over public/dictionary.json. Grouped by word_id; entries with
// a null word_id are new words. Every variant carries an aggregate up/down
// tally and score — not just recordings — since the community's votes now
// decide what's shown for every contribution type (see
// api/recordings/vote/route.js).
export async function GET(req) {
  try {
    const signedIn = await hasActiveSession(req);
    const result = await query(
      `SELECT wv.id, wv.word_id, wv.dialect, wv.variant_type, wv.payload, wv.contributor_name, wv.context_note, wv.created_at,
              COALESCE(rv.up, 0) AS up, COALESCE(rv.down, 0) AS down, c.family_link_id, c.payload->>'source' AS clip_source,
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
      // for a nickname or no name. Family and guest recordings keep their saved
      // credit. The raw name fields don't leave the server.
      const credit = publicCredit(row, 'a contributor', { signedIn });
      row.contributor_name = credit.name;
      row.contributor_id = memberRef(credit.userId, signedIn);
      delete row.family_link_id; delete row.clip_source;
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

    // Recordings made from the 100-word list are heard on the same word's
    // dictionary entry too.
    const words = dictionary.words || [];
    const shared = withListVoices(words, variants);

    return Response.json({ variants: shared, newWords, recorded: countRecorded(words, shareMergedVariants(shared)) }, {
      status: 200,
      // Short TTL — most contribution types now publish instantly (see
      // api/contributions/route.js), and a submitter should see their own
      // work land without waiting minutes for a stale cache to expire.
      headers: { ...sessionCacheHeaders(signedIn), ...(signedIn ? {} : { 'Cache-Control': 'public, max-age=30' }) },
    });
  } catch (error) {
    console.error('Error fetching overlay:', error);
    return Response.json({ error: 'Failed to fetch overlay' }, { status: 500 });
  }
}
