import { query } from '@/lib/db';
import { requireAuth, requireActiveAuth } from '@/lib/auth';
import { CREDIT_MODES, cleanAlias, creditColumns, creditMode } from '@/lib/publicName';

// GET — the signed-in member's public-credit name setting.
export async function GET(req) {
  const { error, status, decoded } = requireAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const result = await query(`SELECT ${creditColumns('u')} FROM users u WHERE u.id = $1`, [decoded.userId]);
    const row = result.rows[0];
    if (!row) return Response.json({ error: 'User not found' }, { status: 404 });
    return Response.json({ mode: creditMode(row), alias: row.credit_alias || '' }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error reading credit name:', err);
    return Response.json({ error: 'Failed to read setting' }, { status: 500 });
  }
}

// PATCH { mode: 'first' | 'full' | 'alias' | 'none', alias? } — change how your name
// shows in public credits. Takes effect everywhere at once, including on
// past contributions; the credit itself stays.
export async function PATCH(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const { mode, alias } = await req.json();
    if (!CREDIT_MODES.includes(mode)) return Response.json({ error: 'Choose first name, full name, nickname or no name' }, { status: 400 });
    const cleaned = mode === 'alias' ? cleanAlias(alias) : null;
    if (mode === 'alias' && !cleaned) return Response.json({ error: 'Nicknames need at least 2 characters' }, { status: 400 });

    await query(
      `UPDATE users SET credit_name_mode = $1, credit_alias = COALESCE($2, credit_alias), updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [mode, cleaned, decoded.userId]
    );
    return Response.json({ ok: true, mode, alias: cleaned || alias || '' });
  } catch (err) {
    // 42703 = undefined column: the migration hasn't been applied yet.
    if (err?.code === '42703') return Response.json({ error: 'This setting is not switched on yet. Please try again later.' }, { status: 503 });
    console.error('Error saving credit name:', err);
    return Response.json({ error: 'Failed to save setting' }, { status: 500 });
  }
}
