import { CONTRIB_XP, DAILY_SUBMIT_XP_CAP, DAILY_CHECK_XP_CAP } from '@/data/contribRules';
import { safely } from '@/lib/savepoint';

// Server-side XP for contributions. Every award is an xp_events row whose
// source names the contribution ("contrib_submit:123"), so each payout can
// be found again: to avoid paying twice, to total a contribution's XP for
// the submitter, and to take it back if the work is removed or rejected.
// All functions take a transaction client from withTransaction.

const submitSource = id => `contrib_submit:${id}`;
const confirmSource = id => `contrib_confirm:${id}`;
const clawbackSource = id => `contrib_clawback:${id}`;

async function pay(client, userId, amount, source) {
  if (!amount) return 0;
  await client.query(`UPDATE users SET xp = GREATEST(0, xp + $1) WHERE id = $2`, [amount, userId]);
  await client.query(`INSERT INTO xp_events (user_id, amount, source) VALUES ($1, $2, $3)`, [userId, amount, source]);
  return amount;
}

// The "right away" share, paid on submit. Capped per rolling 24 hours
// across all of a member's submissions; returns what was actually paid
// (possibly less than the full amount, or 0 once the cap is reached).
export function awardSubmitXp(client, userId, contribution) {
  return safely(client, 'submit', () => submitXp(client, userId, contribution));
}
async function submitXp(client, userId, contribution) {
  const full = CONTRIB_XP[contribution.type]?.now || 0;
  if (!full) return 0;
  // Serialise a member's concurrent submits so two requests can't both
  // read the same headroom under the cap.
  await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [userId]);
  const used = await client.query(
    `SELECT COALESCE(SUM(amount), 0)::int AS used FROM xp_events
     WHERE user_id = $1 AND source LIKE 'contrib_submit:%' AND created_at > now() - interval '24 hours'`,
    [userId]
  );
  const amount = Math.max(0, Math.min(full, DAILY_SUBMIT_XP_CAP - used.rows[0].used));
  return pay(client, userId, amount, submitSource(contribution.id));
}

// The "confirmed" share, paid once when the community upvotes the work or
// a custodian approves it. Idempotent: a second call for the same
// contribution pays nothing. `hasAudio` adds a new word's recording bonus.
export function awardConfirmXp(client, userId, contribution, opts = {}) {
  return safely(client, 'confirm', () => confirmXp(client, userId, contribution, opts));
}
async function confirmXp(client, userId, contribution, { hasAudio = false } = {}) {
  const rules = CONTRIB_XP[contribution.type];
  if (!rules) return 0;
  const already = await client.query(
    `SELECT 1 FROM xp_events WHERE user_id = $1 AND source = $2 LIMIT 1`,
    [userId, confirmSource(contribution.id)]
  );
  if (already.rows.length > 0) return 0;
  const amount = rules.confirmed + (hasAudio && rules.audioBonus ? rules.audioBonus : 0);
  return pay(client, userId, amount, confirmSource(contribution.id));
}

// Takes back everything a contribution has paid out (both shares), once,
// when a custodian removes it or turns a new word down.
export function clawbackXp(client, contributionId) {
  return safely(client, 'clawback', () => takeBack(client, contributionId));
}
async function takeBack(client, contributionId) {
  const paid = await client.query(
    `SELECT user_id, COALESCE(SUM(amount), 0)::int AS total FROM xp_events
     WHERE source IN ($1, $2, $3) GROUP BY user_id`,
    [submitSource(contributionId), confirmSource(contributionId), clawbackSource(contributionId)]
  );
  let taken = 0;
  for (const row of paid.rows) {
    if (row.total > 0) taken += -(await pay(client, row.user_id, -row.total, clawbackSource(contributionId)));
  }
  return taken;
}

// A word check on /check, paid straight away, up to the day's limit. The
// source holds the review's id, not a contribution's. Returns what was paid.
const checkSource = id => `contrib_check:${id}`;
export async function awardCheckXp(client, userId, reviewId, amount) {
  await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [userId]);
  const { rows } = await client.query(
    `SELECT COALESCE(SUM(amount), 0)::int AS used FROM xp_events
      WHERE user_id = $1 AND source LIKE 'contrib_check%' AND created_at > now() - interval '24 hours'`,
    [userId]
  );
  return pay(client, userId, Math.max(0, Math.min(amount, DAILY_CHECK_XP_CAP - rows[0].used)), checkSource(reviewId));
}
// Undoing a check takes back what it paid, which may be nothing.
export async function undoCheckXp(client, userId, reviewId) {
  const { rows } = await client.query(
    `SELECT COALESCE(SUM(amount), 0)::int AS paid FROM xp_events WHERE user_id = $1 AND source = $2`,
    [userId, checkSource(reviewId)]
  );
  return pay(client, userId, -rows[0].paid, `contrib_check_undo:${reviewId}`);
}

// Net XP each of these contributions has earned so far (after clawbacks),
// for the submitter's own list. Returns { [contributionId]: xp }.
export async function xpByContribution(run, ids) {
  if (ids.length === 0) return {};
  const sources = ids.flatMap(id => [submitSource(id), confirmSource(id), clawbackSource(id)]);
  const result = await run(
    `SELECT source, SUM(amount)::int AS xp FROM xp_events WHERE source = ANY($1::text[]) GROUP BY source`,
    [sources]
  );
  const out = {};
  for (const row of result.rows) {
    const id = Number(row.source.split(':')[1]);
    out[id] = (out[id] || 0) + row.xp;
  }
  return out;
}
