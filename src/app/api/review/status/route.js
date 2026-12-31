import { countedChecks, labelFor } from '@/lib/review';

// GET — public. Per checked word: { speakers, soundConfirmed, label } where
// label is 'checked_1' or 'checked_2' (words not yet checked are left out).
// Only custodians' answers count, and only while the entry is unchanged
// since they answered. The dictionary adds these labels the way it adds
// member variants (api/contributions/overlay).
export async function GET() {
  try {
    const checks = await countedChecks(null);
    const out = {};
    for (const [entryId, c] of checks) {
      const label = labelFor(c);
      if (label) out[entryId] = { speakers: c.speakers, soundConfirmed: c.soundConfirmed, label };
    }
    return Response.json(out, { headers: { 'Cache-Control': 'public, max-age=15, stale-while-revalidate=60' } });
  } catch (err) {
    console.error('Error loading check status:', err);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}
