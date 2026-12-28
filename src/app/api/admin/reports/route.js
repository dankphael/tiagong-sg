import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';

// GET ?status=open|all — the admin Reports tab. Open child-safety reports
// first, then newest first.
export async function GET(req) {
  const { error, status } = await requireAdmin(req);
  if (error) return Response.json({ error }, { status });

  try {
    const which = new URL(req.url).searchParams.get('status') === 'all' ? 'all' : 'open';
    const { rows } = await query(
      `SELECT r.id, r.target_type, r.target_id, r.target_user_id, r.reason, r.note, r.snapshot, r.status,
              r.created_at, r.resolved_at,
              rep.first_name AS reporter_first, rep.last_name AS reporter_last,
              tu.first_name AS target_first, tu.last_name AS target_last, tu.deactivated AS target_deactivated,
              (SELECT COUNT(*) FROM reports r2 WHERE r2.target_user_id = r.target_user_id AND r.target_user_id IS NOT NULL) AS reports_about_user
         FROM reports r
         LEFT JOIN users rep ON rep.id = r.reporter_id
         LEFT JOIN users tu ON tu.id = r.target_user_id
        WHERE ($1 = 'all' OR r.status = 'open')
        ORDER BY (r.status = 'open') DESC, (r.reason = 'child_safety') DESC, r.created_at DESC
        LIMIT 200`,
      [which]
    );
    return Response.json(rows.map(r => ({
      id: r.id,
      targetType: r.target_type,
      targetId: r.target_id,
      targetUserId: r.target_user_id,
      targetName: [r.target_first, r.target_last].filter(Boolean).join(' ') || null,
      targetDeactivated: !!r.target_deactivated,
      reportsAboutUser: Number(r.reports_about_user) || 0,
      reporterName: [r.reporter_first, r.reporter_last].filter(Boolean).join(' ') || 'A deleted member',
      reason: r.reason,
      note: r.note,
      snapshot: r.snapshot,
      status: r.status,
      createdAt: r.created_at,
      resolvedAt: r.resolved_at,
    })));
  } catch (err) {
    console.error('Error loading reports:', err);
    return Response.json({ error: 'Failed to load reports' }, { status: 500 });
  }
}
