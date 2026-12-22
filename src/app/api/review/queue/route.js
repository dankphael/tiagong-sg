import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { ageSql, ADULT_AGE } from '@/lib/age';
import { dialects } from '@/data/staticData';
import { buildQueue, listenSound } from '@/lib/review';

const VALID_DIALECTS = dialects.map(d => d.id);

// GET ?dialect=teochew — the next 10 words for this member to check, each
// with the recording to play (never the member's own; custodians of the
// dialect may also hear review-only recordings), plus whether they've
// answered the voice question yet.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const dialect = new URL(req.url).searchParams.get('dialect');
    if (!VALID_DIALECTS.includes(dialect)) {
      return Response.json({ error: 'Choose a dialect' }, { status: 400 });
    }
    const me = await query(`SELECT custodian_dialects, voice_public, ${ageSql()} AS age FROM users WHERE id = $1`, [decoded.userId]);
    const isCustodian = (me.rows[0]?.custodian_dialects || []).includes(dialect);

    const cards = await buildQueue(decoded.userId, dialect);
    const words = await Promise.all(cards.map(async c => ({
      ...c,
      listen: await listenSound(c.id, decoded.userId, isCustodian),
    })));

    return Response.json({
      dialect,
      counted: isCustodian,
      voicePublic: me.rows[0]?.voice_public ?? null,
      // Same rule as api/review/answer: a Yes is only public for adults.
      adult: Number(me.rows[0]?.age) >= ADULT_AGE,
      words,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error building the check queue:', err);
    return Response.json({ error: 'Failed to load words' }, { status: 500 });
  }
}
