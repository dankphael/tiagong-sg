import { query } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';

// PATCH { firstName, lastName } — change only your name. The profile route
// saves every field at once, so it can't be used from a page that hasn't
// loaded the whole profile. A blank family name is saved blank.
export async function PATCH(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  try {
    const body = await req.json();
    const clean = v => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, 100) : '');
    const firstName = clean(body.firstName);
    const lastName = clean(body.lastName);
    if (!firstName) return Response.json({ error: 'Please type the name people will see' }, { status: 400 });
    await query(
      'UPDATE users SET first_name = $1, last_name = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      [firstName, lastName || null, decoded.userId]
    );
    return Response.json({ ok: true, firstName, lastName });
  } catch (err) {
    console.error('Error saving name:', err);
    return Response.json({ error: 'Failed to save name' }, { status: 500 });
  }
}
