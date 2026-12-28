import { nextToRecord } from '@/lib/needsVoice';
import { dialects } from '@/data/staticData';

// GET /api/record/next?dialect=hokkien&after=<word id>, public: the page of
// the next word that needs a voice, for "Record another word" after a
// recording. { href: null } when every word has one.
export async function GET(req) {
  const headers = { 'Cache-Control': 'no-store' };
  const q = new URL(req.url).searchParams;
  const dialect = q.get('dialect');
  if (!dialects.some(d => d.id === dialect)) return Response.json({ error: 'Unknown dialect' }, { status: 400, headers });
  try {
    return Response.json({ href: await nextToRecord(dialect, q.get('after')) }, { headers });
  } catch (err) {
    console.error('Error finding the next word to record:', err);
    return Response.json({ error: 'Failed' }, { status: 500, headers });
  }
}
