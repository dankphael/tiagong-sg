import { query } from '@/lib/db';
import { findLink, heldCount, HELD_CAP, FAMILY_CONSENT_VERSION } from '@/lib/familyLink';

// POST {adult: true, voicePublic: boolean} — the speaker agrees (public, no
// sign-in). Without adult: true nothing is saved and no clip can be sent.
export async function POST(req, { params }) {
  try {
    const { token } = await params;
    const link = await findLink(token);
    if (!link || link.state !== 'open') return Response.json({ state: 'ended' }, { status: 410 });
    const body = await req.json().catch(() => ({}));
    if (body.adult !== true) return Response.json({ error: 'The speaker must be 18 or older' }, { status: 400 });
    if (typeof body.voicePublic !== 'boolean') return Response.json({ error: 'voicePublic is required' }, { status: 400 });
    // "No" clips wait for a checker, so they need room in the queue.
    if (!body.voicePublic && await heldCount() >= HELD_CAP) return Response.json({ state: 'full' }, { status: 503 });
    await query(
      `UPDATE family_links SET consent_version = $2, consent_at = NOW(), voice_public = $3 WHERE id = $1`,
      [link.id, FAMILY_CONSENT_VERSION, body.voicePublic]
    );
    return Response.json({ ok: true }, { headers: { 'Referrer-Policy': 'no-referrer' } });
  } catch (err) {
    console.error('Error saving family link consent:', err);
    return Response.json({ error: 'Not saved' }, { status: 500 });
  }
}
