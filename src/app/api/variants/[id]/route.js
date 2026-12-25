import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { clawbackXp } from '@/lib/contribXp';
import { deleteContribution } from '@/lib/deleteContribution';
import { takeBackFamilyQuest } from '@/lib/familyLink';
import { safely } from '@/lib/savepoint';

// DELETE — the member who added it deletes their own word, meaning,
// example or recording (terms of use, section 3): the variant, its
// contribution and any audio go entirely, and its XP is taken back.
//
// Or an admin or a custodian of the variant's dialect removes a
// published community contribution (audio, correction, example,
// interpretation) that needs to come down regardless of vote count — abuse,
// spam, doxxing. Downvoting sinks and hides a variant on its own (see
// VariantChips.HIDDEN_SCORE_THRESHOLD); this is the harder backstop for
// content that can't wait for votes. Deletes the word_variants row
// (cascading its recording_votes) and marks the parent contribution
// 'removed' so api/audio/[id] stops serving any attached clip publicly.
export async function DELETE(req, { params }) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { id } = await params;

    const variantResult = await query(`SELECT id, dialect, contribution_id, payload FROM word_variants WHERE id = $1`, [id]);
    if (variantResult.rows.length === 0) {
      return Response.json({ error: 'Variant not found' }, { status: 404 });
    }
    const variant = variantResult.rows[0];

    if (variant.contribution_id != null) {
      const owner = await query(`SELECT user_id FROM contributions WHERE id = $1`, [variant.contribution_id]);
      if (owner.rows[0]?.user_id === decoded.userId) {
        await withTransaction(client => deleteContribution(client, variant.contribution_id));
        return Response.json({ success: true, deleted: 'own' }, { status: 200 });
      }
    }

    const userResult = await query(`SELECT custodian_dialects, account_type FROM users WHERE id = $1`, [decoded.userId]);
    const custodianDialects = userResult.rows[0]?.custodian_dialects || [];
    const isAdmin = userResult.rows[0]?.account_type === 'admin';
    if (!isAdmin && (!Array.isArray(custodianDialects) || !custodianDialects.includes(variant.dialect))) {
      return Response.json({ error: 'Not authorized to remove content for this dialect' }, { status: 403 });
    }

    await withTransaction(async (client) => {
      await client.query(`DELETE FROM word_variants WHERE id = $1`, [id]);
      // A new word's own recording has no contribution_id (contributions/[id]/
      // review): its audio stops playing publicly, and the word stays.
      if (variant.contribution_id == null && variant.payload?.audioClipId) {
        await client.query(
          `UPDATE contributions SET payload = payload || '{"audioPrivate": true}'::jsonb
            WHERE type = 'new_word' AND id = (SELECT contribution_id FROM audio_clips WHERE id = $1)`, [variant.payload.audioClipId]);
      }
      if (variant.contribution_id != null) {
        await client.query(`UPDATE contributions SET status = 'removed', updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [variant.contribution_id]);
        // Removed content keeps none of the XP it earned.
        await clawbackXp(client, variant.contribution_id);
        // An admin's removal is the abuse case: a family-link clip that no
        // longer counts can also cost the maker the family quest bonus.
        if (isAdmin) {
          const fl = await client.query(
            `SELECT fl.maker_id FROM contributions c JOIN family_links fl ON fl.id = c.family_link_id WHERE c.id = $1`,
            [variant.contribution_id]
          );
          if (fl.rows[0]) await safely(client, 'family quest clawback', () => takeBackFamilyQuest(client, fl.rows[0].maker_id));
        }
      }
    });

    return Response.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error('Error removing variant:', err);
    return Response.json({ error: 'Failed to remove variant' }, { status: 500 });
  }
}
