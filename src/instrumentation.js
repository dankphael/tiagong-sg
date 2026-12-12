import { query, withTransaction } from './lib/db.js';
import { insertVariant, resolveContributorName } from './lib/variants.js';

// Types that now publish instantly on submit instead of sitting in the
// custodian queue — see api/contributions/route.js. Any row still
// 'pending' from before that change needs to be published and given its
// word_variants row so it isn't stranded mid-queue.
const INSTANT_PUBLISH_TYPES = ['correction', 'usage_example', 'pronunciation_audio', 'interpretation'];

// One-time backfill, safe to re-run: a contribution only shows up here
// while status = 'pending', so once it's published it's never selected
// again. word_variants.contribution_id is also UNIQUE, so even a
// concurrent/duplicate run can't double-publish the same contribution.
async function backfillInstantPublish() {
  const pending = await query(
    `SELECT id, user_id, type, word_id, dialect, payload FROM contributions WHERE status = 'pending' AND type = ANY($1)`,
    [INSTANT_PUBLISH_TYPES]
  );
  for (const contribution of pending.rows) {
    try {
      await withTransaction(async (client) => {
        const contributorName = await resolveContributorName(contribution.user_id, client);
        await insertVariant(contribution, contributorName, {}, client);
        await client.query(`UPDATE contributions SET status = 'published', updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [contribution.id]);
      });
    } catch (err) {
      console.error(`Backfill: could not publish contribution ${contribution.id}:`, err.message);
    }
  }
  if (pending.rows.length > 0) {
    console.log(`Backfill: published ${pending.rows.length} previously-pending contribution(s)`);
  }
}

export async function register() {
  // Schema changes live in supabase/migrations and are applied once with the
  // Supabase CLI. They no longer run here on every cold start.
  try {
    await backfillInstantPublish();
  } catch (error) {
    console.error('Instant-publish backfill failed:', error);
    // Log error but don't block startup to avoid cascading failures
  }
}
