import { query } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

// GET — serve a community word photo. Only public once a custodian has
// approved the new_word contribution ('accepted' or 'published'). Pending
// or rejected photos are visible only to the submitter, a custodian for that
// dialect, or an admin.
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const result = await query(
      `SELECT wp.mime_type, wp.data, c.status, c.dialect, c.user_id
       FROM word_photos wp
       JOIN contributions c ON wp.contribution_id = c.id
       WHERE wp.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return Response.json({ error: 'Photo not found' }, { status: 404 });
    }
    const photo = result.rows[0];

    if (photo.status === 'accepted' || photo.status === 'published') {
      return new Response(Buffer.from(photo.data, 'base64'), {
        status: 200,
        headers: {
          'Content-Type': photo.mime_type,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    const { error, status, decoded } = requireAuth(req);
    if (error) return Response.json({ error }, { status });

    if (decoded.userId !== photo.user_id) {
      const userResult = await query(
        `SELECT custodian_dialects, account_type FROM users WHERE id = $1`,
        [decoded.userId]
      );
      const custodianDialects = userResult.rows[0]?.custodian_dialects || [];
      const isAdmin = userResult.rows[0]?.account_type === 'admin';
      const isCustodian = Array.isArray(custodianDialects) && custodianDialects.includes(photo.dialect);
      if (!isAdmin && !isCustodian) {
        return Response.json({ error: 'Not authorized to view this photo' }, { status: 403 });
      }
    }

    return new Response(Buffer.from(photo.data, 'base64'), {
      status: 200,
      headers: {
        'Content-Type': photo.mime_type,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Error serving word photo:', err);
    return Response.json({ error: 'Failed to load photo' }, { status: 500 });
  }
}
