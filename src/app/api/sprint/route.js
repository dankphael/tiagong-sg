import { query } from '@/lib/db';
import { sprintData, sprintDialects, sprintCards, SPRINT_PREFIX } from '@/lib/sprint';

// GET — public: progress of the 100-word sprint (elder-first plan item 4).
// ?dialect=teochew → that dialect's words with each one's state;
// no dialect → a summary per dialect in the list.
// A word counts as recorded once a recording of it is approved (public or
// checking only); "waiting" means one is held for review.
export async function GET(req) {
  const headers = { 'Cache-Control': 'public, max-age=60, s-maxage=60' };
  try {
    const data = sprintData();
    if (!data) return Response.json({ dialects: [] }, { headers });
    const { rows } = await query(
      `SELECT dialect, word_id,
              BOOL_OR(status IN ('accepted', 'published', 'review_only')) AS recorded,
              BOOL_OR(status = 'pending') AS waiting
         FROM contributions
        WHERE type = 'pronunciation_audio' AND word_id LIKE $1
        GROUP BY dialect, word_id`,
      [`${SPRINT_PREFIX}%`]
    );
    const state = new Map(rows.map(r => [`${r.dialect}|${r.word_id}`, r.recorded ? 'recorded' : r.waiting ? 'waiting' : 'needed']));
    const wordsFor = d => sprintCards(d).map(c => ({ ...c, state: state.get(`${d}|${c.id}`) || 'needed' }));

    const url = new URL(req.url);
    const one = url.searchParams.get('dialect');
    if (one) {
      if (!sprintDialects().includes(one)) return Response.json({ error: 'Not in the sprint' }, { status: 404 });
      const words = wordsFor(one);
      return Response.json({
        title: data.title, dialect: one, total: words.length,
        recorded: words.filter(w => w.state === 'recorded').length,
        waiting: words.filter(w => w.state === 'waiting').length,
        words,
      }, { headers });
    }
    return Response.json({
      title: data.title,
      dialects: sprintDialects().map(d => {
        const words = wordsFor(d);
        return { dialect: d, total: words.length, recorded: words.filter(w => w.state === 'recorded').length, waiting: words.filter(w => w.state === 'waiting').length };
      }),
    }, { headers });
  } catch (err) {
    console.error('Error reading sprint progress:', err);
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
