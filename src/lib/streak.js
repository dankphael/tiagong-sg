// The streak counts days on which a member did something: finished the
// daily challenge or contributed to the archive. users.last_daily_date is
// the last such day (a DATE, in Singapore time).
//
// Whether today's *challenge* is done is tracked separately, by a
// zero-amount 'daily_challenge' xp_events row, so contributing keeps the
// streak without using up the challenge's reward.

// The Singapore calendar day, computed by the database so a client clock
// can't skew it, and the instant that day began.
export const SG_TODAY = `(now() AT TIME ZONE 'Asia/Singapore')::date`;
export const SG_DAY_START = `((now() AT TIME ZONE 'Asia/Singapore')::date::timestamp AT TIME ZONE 'Asia/Singapore')`;

// Marks today as a streak day. Computed from the PREVIOUS last_daily_date,
// so a second call on the same day changes nothing. `run` is query() or a
// transaction client's query. Returns { streak, lastDailyDate, extended },
// where `extended` is true when this call is what kept today.
export async function keepStreak(run, userId) {
  const result = await run(
    `WITH prev AS (SELECT last_daily_date AS d FROM users WHERE id = $1)
     UPDATE users SET
       streak = CASE
         WHEN last_daily_date = ${SG_TODAY} THEN streak
         WHEN last_daily_date = ${SG_TODAY} - 1 THEN streak + 1
         ELSE 1
       END,
       last_daily_date = ${SG_TODAY},
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING streak, to_char(last_daily_date, 'YYYY-MM-DD') AS last_daily_date,
               (SELECT d FROM prev) IS DISTINCT FROM ${SG_TODAY} AS extended`,
    [userId]
  );
  const row = result.rows[0] || {};
  return { streak: row.streak, lastDailyDate: row.last_daily_date || null, extended: !!row.extended };
}

// Records that today's daily challenge is done (once per day).
export async function markChallengeDone(run, userId) {
  await run(
    `INSERT INTO xp_events (user_id, amount, source)
     SELECT $1, 0, 'daily_challenge'
     WHERE NOT EXISTS (
       SELECT 1 FROM xp_events WHERE user_id = $1 AND source = 'daily_challenge' AND created_at >= ${SG_DAY_START}
     )`,
    [userId]
  );
}

// SQL for "has this user finished today's challenge?", for a SELECT on
// users. Also counts today's 'dailyComplete' XP so challenges finished
// before this marker existed still count.
export const CHALLENGE_DONE_TODAY_SQL = `EXISTS (
  SELECT 1 FROM xp_events xe
  WHERE xe.user_id = users.id AND xe.source IN ('daily_challenge', 'dailyComplete') AND xe.created_at >= ${SG_DAY_START}
)`;
