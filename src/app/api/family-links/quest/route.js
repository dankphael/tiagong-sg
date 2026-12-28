import { query } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { familyVoices, questDone, FAMILY_QUEST } from '@/lib/familyLink';

// GET → the member's "Record with your family" quest progress.
export async function GET(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const [voices, done] = await Promise.all([familyVoices(query, decoded.userId), questDone(query, decoded.userId)]);
    return Response.json({ voices, goal: FAMILY_QUEST.goal, xp: FAMILY_QUEST.xp, done }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error loading the family quest:', err);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}
