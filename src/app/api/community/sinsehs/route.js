import { query } from '@/lib/db';
import { ageSql, ADULT_AGE } from '@/lib/age';

// GET — how many Sin Sehs (mentors) are listed, and in which dialects.
// Public, and only a count: signed-out visitors can't open the directory
// (/api/users/profiles), so this tells them honestly whether anyone is
// there. Same people as the directory: active adults.
export async function GET() {
  try {
    const result = await query(
      `SELECT dialect_group AS dialect, COUNT(*) AS n FROM users
       WHERE role IN ('mentor', 'both') AND NOT COALESCE(deactivated, false) AND ${ageSql()} >= ${ADULT_AGE}
       GROUP BY dialect_group ORDER BY n DESC, dialect_group`
    );
    return Response.json({
      count: result.rows.reduce((sum, r) => sum + Number(r.n), 0),
      dialects: result.rows.map(r => r.dialect).filter(Boolean),
    }, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch (error) {
    console.error('Error counting Sin Sehs:', error);
    return Response.json({ error: 'Failed to count Sin Sehs' }, { status: 500 });
  }
}
