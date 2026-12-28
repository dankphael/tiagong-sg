import { withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { applyProgressChanges } from '@/lib/progressSync';

// Both methods only add to what's saved; neither replaces it.
async function save(req, pick) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const changes = pick(await req.json());
    await withTransaction(async client => {
      // Locked, so saves from two tabs or phones take turns.
      const { rows } = await client.query('SELECT progress FROM users WHERE id = $1 FOR UPDATE', [decoded.userId]);
      await client.query(
        'UPDATE users SET progress = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [JSON.stringify(applyProgressChanges(rows[0]?.progress, changes)), decoded.userId]
      );
    });
    return Response.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error('Error saving progress:', err);
    return Response.json({ error: 'Failed to save progress' }, { status: 500 });
  }
}

// { changes }: see lib/progressSync.js. POST, not PATCH: if the site is
// rolled back, the older PATCH would read this body as empty and erase
// everything. It has no POST, so the save is refused instead.
export function POST(req) {
  return save(req, body => body?.changes);
}

// Pages opened before December 2026's fix still send everything they have,
// which may be nothing. Add it; never let it remove anything.
export function PATCH(req) {
  return save(req, body => body);
}
