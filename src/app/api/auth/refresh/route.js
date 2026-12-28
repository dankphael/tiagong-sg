import jwt from 'jsonwebtoken';
import { requireActiveAuth } from '@/lib/auth';

// POST: keep an active member signed in. Sessions last 30 days and were
// never renewed, so even daily visitors were signed out on day 30. The app
// calls this at most once a day; a session older than 7 days is swapped
// for a fresh 30-day one (same lifetime as /api/auth/google). A phone left
// unused still signs out 30 days after its last renewal, and a deactivated
// account can't renew.
const RENEW_AFTER_SECONDS = 7 * 24 * 60 * 60;

export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  const age = Math.floor(Date.now() / 1000) - (decoded.iat || 0);
  if (age < RENEW_AFTER_SECONDS) return Response.json({ token: null });

  const token = jwt.sign(
    { userId: decoded.userId, email: decoded.email },
    process.env.JWT_SECRET, // requireActiveAuth already refused if unset
    { expiresIn: '30d' }
  );
  return Response.json({ token });
}
