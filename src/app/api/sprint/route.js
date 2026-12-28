import { query } from '@/lib/db';
import { sprintData, sprintDialects, sprintCards } from '@/lib/sprint';
import { listWordIds } from '@/lib/sprintVoices';
import { wordPicture } from '@/lib/wordPictures.mjs';
import map from '@/data/sprintDictionary.json';

// GET — public: progress of the 100-word sprint (elder-first plan item 4).
// ?dialect=teochew → that dialect's words with each one's state;
// ?words=1 → every dialect with its words (the board on /contribute);
// neither → a summary per dialect in the list.
// A word counts as recorded once anyone can play a recording of it, made from
// the list or from the same word in the dictionary (lib/sprintVoices.js).
// "waiting" means one is held for a check. Recordings that are private,
// turned down or taken down count as neither.
export async function GET(req) {
  const headers = { 'Cache-Control': 'public, max-age=60, s-maxage=60' };
  try {
    const data = sprintData();
    if (!data) return Response.json({ dialects: [] }, { headers });
    const ids = [...new Set(sprintDialects().flatMap(d => sprintCards(d).flatMap(c => listWordIds(d, c.id))))];
    const { rows } = await query(
      `SELECT wv.dialect, wv.word_id, 'recorded' AS state
         FROM word_variants wv LEFT JOIN contributions c ON c.id = wv.contribution_id
        WHERE wv.variant_type = 'pronunciation' AND wv.payload ? 'audioClipId' AND wv.word_id = ANY($1::text[])
          AND (c.id IS NULL OR c.status IN ('published', 'accepted'))
       UNION
       SELECT dialect, word_id, 'waiting' FROM contributions
        WHERE type = 'pronunciation_audio' AND status = 'pending' AND word_id = ANY($1::text[])`,
      [ids]
    );
    const has = new Set(rows.map(r => `${r.state}|${r.dialect}|${r.word_id}`));
    const stateOf = (d, c) => ['recorded', 'waiting'].find(s => listWordIds(d, c.id).some(id => has.has(`${s}|${d}|${id}`))) || 'needed';
    const progress = d => {
      const words = sprintCards(d).map(c => ({ ...c, state: stateOf(d, c), picture: photo(d, c) }));
      return {
        dialect: d, total: words.length,
        recorded: words.filter(w => w.state === 'recorded').length,
        waiting: words.filter(w => w.state === 'waiting').length,
        words,
      };
    };

    const q = new URL(req.url).searchParams;
    const one = q.get('dialect');
    if (one) {
      if (!sprintDialects().includes(one)) return Response.json({ error: 'Not in the sprint' }, { status: 404 });
      return Response.json({ title: data.title, ...progress(one) }, { headers });
    }
    const all = sprintDialects().map(progress);
    return Response.json({ title: data.title, dialects: q.has('words') ? all : all.map(({ words, ...rest }) => rest) }, { headers });
  } catch (err) {
    console.error('Error reading sprint progress:', err);
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}

// The photo the same word has in the dictionary, or one for this exact meaning.
function photo(dialect, card) {
  const { same, leftOut } = map; // left out for its reading, not its meaning
  const entries = [...Object.entries(same[dialect]?.[card.conceptId] || {}), ...Object.entries(leftOut[dialect]?.[card.conceptId] || {}).map(([id, e]) => [id, e.meaning])];
  for (const [id, meaning] of [...entries, [null, card.english]]) {
    const p = wordPicture(id, meaning);
    if (p) return p.src;
  }
  return null;
}
