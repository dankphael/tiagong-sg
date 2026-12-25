import { findLink, doneWordIds, wordCards, creditFor } from '@/lib/familyLink';
import { dialects } from '@/data/staticData';

// GET — public, no sign-in: what the speaker's screen needs for a family
// link. Never returns the maker's private label or anything about them
// beyond the credit line the speaker agrees to.
const HEADERS = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

export async function GET(req, { params }) {
  try {
    const { token } = await params;
    const link = await findLink(token);
    if (!link || link.state !== 'open') return Response.json({ state: 'ended' }, { headers: HEADERS });

    const done = await doneWordIds(link.id);
    const remaining = link.word_ids.filter(id => !done.has(id));
    const d = dialects.find(x => x.id === link.dialect);
    const credit = await creditFor(link);
    return Response.json({
      state: 'open',
      dialect: { id: link.dialect, name: d?.name || link.dialect, chinese: d?.chinese || '' },
      credit,
      // Made at a centre or event: the page says "the helper at {place}".
      // Only when the credit already names the place (an adult maker).
      place: link.credit_place && credit === `Recorded at ${link.credit_place}` ? link.credit_place : null,
      consented: !!link.consent_at,
      voicePublic: link.voice_public,
      done: link.clips,
      max: link.max_clips,
      words: wordCards(remaining, link.dialect).slice(0, link.max_clips - link.clips),
    }, { headers: HEADERS });
  } catch (err) {
    console.error('Error reading family link:', err);
    return Response.json({ error: 'Something went wrong' }, { status: 500, headers: HEADERS });
  }
}
