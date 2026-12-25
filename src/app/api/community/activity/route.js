import { query } from '@/lib/db';
import { memberRef } from '@/lib/memberCode';
import { creditColumns, publicName, linksToProfile } from '@/lib/publicName';
import { publicCredit } from '@/lib/publicCredit';

const KIND_LABELS = {
  new_word: 'added a word',
  usage_example: 'added a usage example',
  pronunciation: 'recorded a pronunciation',
  interpretation: 'added an interpretation',
  spelling: 'suggested a correction',
  romanisation: 'suggested a correction',
  definition: 'suggested a correction',
  usage_context: 'suggested a correction',
};

// GET — public recent-activity feed for the /community page and the home
// strip: accepted contributions (word_variants, which only exist for
// accepted ones) plus new members. Two separate queries unioned in JS
// (simpler than a SQL UNION across differently-shaped tables) and merged by
// timestamp, newest first, capped at 30. With ?total=1 it answers
// { items, members }, where members is how many people have joined.
export async function GET(req) {
  try {
    const wantTotal = new URL(req.url).searchParams.get('total') === '1';
    const [variants, members, total] = await Promise.all([
      query(
        `SELECT wv.word_id, wv.dialect, wv.variant_type, wv.contributor_name, wv.created_at, c.family_link_id, c.payload->>'source' AS clip_source,
                u.id AS member_id, u.first_name, u.last_name, ${creditColumns('u')}
         FROM word_variants wv
         JOIN contributions c ON c.id = wv.contribution_id
         LEFT JOIN users u ON u.id = c.user_id
         ORDER BY wv.created_at DESC LIMIT 20`
      ),
      query(
        `SELECT u.id, u.first_name, u.dialect_group, u.created_at, ${creditColumns('u')} FROM users u
         WHERE NOT COALESCE(u.deactivated, false)
         ORDER BY created_at DESC LIMIT 10`
      ),
      wantTotal ? query(`SELECT COUNT(*)::int AS n FROM users WHERE NOT COALESCE(deactivated, false)`) : null,
    ]);

    const items = [
      ...variants.rows.map(r => ({ r, credit: publicCredit(r) })).map(({ r, credit }) => ({
        kind: r.variant_type === 'pronunciation' ? 'pronunciation' : 'contribution',
        label: KIND_LABELS[r.variant_type] || 'contributed',
        // The member's current public-credit name (first name, full, nickname
        // or none),
        // not the name saved when they contributed; family and guest
        // recordings keep their saved credit.
        userId: memberRef(credit.userId, false),
        name: credit.name,
        dialect: r.dialect,
        wordId: r.word_id,
        at: r.created_at,
      })),
      ...members.rows.map(r => ({
        kind: 'new_member',
        label: 'joined tiagongSG',
        userId: linksToProfile(r) ? memberRef(r.id, false) : null,
        // First name only for "joined", as before, unless they chose otherwise.
        name: publicName({ ...r, last_name: null }, 'A new member'),
        dialect: r.dialect_group || null,
        wordId: null,
        at: r.created_at,
      })),
    ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 30);

    return Response.json(wantTotal ? { items, members: total.rows[0].n } : items, {
      status: 200,
      headers: { 'Cache-Control': 'public, max-age=60' },
    });
  } catch (error) {
    console.error('Error fetching community activity:', error);
    return Response.json({ error: 'Failed to fetch activity' }, { status: 500 });
  }
}
