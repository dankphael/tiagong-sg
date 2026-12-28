import { requireAdmin } from '@/lib/adminAuth';
import { heldCount, HELD_CAP } from '@/lib/familyLink';

// GET — admins: how many family-link recordings are waiting for review,
// against the site-wide cap (ops/tech/family-link.md). /admin warns at 80%.
export async function GET(req) {
  const auth = await requireAdmin(req);
  if (auth.error) return Response.json({ error: auth.error }, { status: auth.status });
  try {
    return Response.json({ held: await heldCount(), cap: HELD_CAP }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('Error counting held family clips:', err);
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
