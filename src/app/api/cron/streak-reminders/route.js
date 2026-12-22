import { query } from '@/lib/db';
import { dropOldGuestKeys } from '@/lib/familyLink';
import { SG_TODAY } from '@/lib/streak';
import { pushConfigured, sendToUser } from '@/lib/push';

// Evening streak reminder, run once a day by Vercel Cron (vercel.json,
// 11:30 UTC = 7:30 pm Singapore). Vercel calls it with
// "Authorization: Bearer $CRON_SECRET"; anyone else gets 401.
//
// Who gets one (only members with a subscribed device and streak
// reminders switched on):
// - kept their streak yesterday but not yet today: "don't lose it"
// - last kept it exactly 3 days ago: one "start again" nudge, then silence
export const maxDuration = 60;

export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // The day's one scheduled job also removes guests' coded addresses
  // (/privacy: "within two days"). First, as reminders may be switched off.
  let guestCodes = null; // null: it failed, see the log
  try { guestCodes = await dropOldGuestKeys(); } catch (err) { console.error('Removing guest codes failed:', err); }

  if (!pushConfigured()) return Response.json({ skipped: 'push not configured', guestCodes });

  const { rows } = await query(
    `SELECT u.id, u.first_name, u.streak, (${SG_TODAY} - u.last_daily_date) AS days_since
       FROM users u
      WHERE u.notify_streak AND NOT COALESCE(u.deactivated, false)
        AND u.last_daily_date IN (${SG_TODAY} - 1, ${SG_TODAY} - 3)
        AND EXISTS (SELECT 1 FROM push_subscriptions ps WHERE ps.user_id = u.id)`
  );

  let sent = 0;
  for (const u of rows) {
    const atRisk = Number(u.days_since) === 1;
    const payload = atRisk
      ? {
          title: u.streak > 1 ? `Keep your ${u.streak}-day streak` : 'Keep your streak going',
          body: 'Do today’s challenge or add a word before midnight.',
          url: '/learn', tag: 'streak',
        }
      : {
          title: 'Start a new streak today',
          body: 'Five minutes of flashcards is enough. Your words are waiting.',
          url: '/learn', tag: 'streak',
        };
    sent += await sendToUser(u.id, 'streak', payload, { ttl: 60 * 60 * 4 });
  }
  return Response.json({ members: rows.length, devices: sent, guestCodes });
}
