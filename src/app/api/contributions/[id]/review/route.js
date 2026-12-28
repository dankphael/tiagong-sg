import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { insertVariant, resolveContributorName } from '@/lib/variants';
import { awardConfirmXp, clawbackXp } from '@/lib/contribXp';
import { communityWordId } from '@/lib/wordId';
import { creditFor, withNickname, awardFamilyQuest, GUEST_CREDIT } from '@/lib/familyLink';
import { safely } from '@/lib/savepoint';

// PATCH {action: 'accept'|'reject', note} — a custodian reviews a pending
// contribution. Only 'new_word' (mints a brand-new dictionary card) and
// 'error_flag' (a takedown report) still reach this queue — every other
// contribution type now publishes instantly on submit, see
// api/contributions/route.js. Accept inserts a word_variants row (variants
// coexist with the original — they never replace it) and awards XP to the
// submitter; this XP grant is the one server-authoritative exception for
// new_word/error_flag, since the submitter is offline at review time.
// (Other types award XP when the community upvotes them — see
// api/recordings/vote/route.js.)
export async function PATCH(req, { params }) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { id } = await params;
    // checkingOnly: approve as 'review_only' even if the speaker said yes.
    // dropNickname: approve the clip but not the speaker's nickname.
    const { action, note, checkingOnly, dropNickname } = await req.json();

    if (!['accept', 'reject'].includes(action)) {
      return Response.json({ error: 'Invalid action' }, { status: 400 });
    }

    const contributionResult = await query(`SELECT * FROM contributions WHERE id = $1`, [id]);
    if (contributionResult.rows.length === 0) {
      return Response.json({ error: 'Contribution not found' }, { status: 404 });
    }
    const contribution = contributionResult.rows[0];

    if (contribution.status !== 'pending') {
      return Response.json({ error: 'This contribution has already been reviewed' }, { status: 409 });
    }

    const userResult = await query(`SELECT custodian_dialects, account_type FROM users WHERE id = $1`, [decoded.userId]);
    const custodianDialects = userResult.rows[0]?.custodian_dialects || [];
    const isAdmin = userResult.rows[0]?.account_type === 'admin';
    if (!isAdmin && (!Array.isArray(custodianDialects) || !custodianDialects.includes(contribution.dialect))) {
      return Response.json({ error: 'Not authorized to review this dialect' }, { status: 403 });
    }

    // A held recording from a Family Recording Link (ops/tech/family-link.md):
    // the speaker said No to learners hearing it, so approve → 'review_only'
    // (that dialect's custodians only); reject → deleted with its audio.
    // The answer kept on the clip decides: a later Yes on the same link
    // never makes an earlier No clip public.
    // A guest's "Record 1 word" clip works the same way, with the speaker's
    // answer kept on the clip and no owner to pay XP to.
    const isGuest = contribution.payload?.source === 'guest';
    if (contribution.family_link_id || isGuest) {
      const link = isGuest ? null : (await query(`SELECT * FROM family_links WHERE id = $1`, [contribution.family_link_id])).rows[0];
      const row = await withTransaction(async (client) => {
        if (action === 'reject') {
          await client.query(`DELETE FROM audio_clips WHERE contribution_id = $1`, [contribution.id]);
          await client.query(`DELETE FROM contributions WHERE id = $1`, [contribution.id]);
          return { id: contribution.id, status: 'deleted' };
        }
        const isPublic = checkingOnly !== true &&
          (isGuest ? contribution.payload?.voicePublic === true : contribution.payload?.voicePublic !== false && link?.voice_public === true);
        if (dropNickname === true && contribution.payload?.nickname) {
          await client.query(`UPDATE contributions SET payload = payload - 'nickname' WHERE id = $1`, [contribution.id]);
        }
        const nickname = dropNickname === true ? null : contribution.payload?.nickname || null;
        const updated = await client.query(
          `UPDATE contributions SET status = $1, reviewer_id = $2, review_note = $3, reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
           WHERE id = $4
           RETURNING id, user_id, type, word_id, dialect, payload, reason, status, review_note, reviewed_at, created_at`,
          [isPublic ? 'accepted' : 'review_only', decoded.userId, note || null, id]
        );
        if (isPublic) {
          const credit = withNickname(isGuest ? GUEST_CREDIT : await creditFor(link, client), nickname);
          // The public variant gets only the clip id: never a guest's daily
          // key, delete hash or consent details.
          const publicPayload = { audioClipId: contribution.payload?.audioClipId, source: contribution.payload?.source };
          await insertVariant({ ...contribution, payload: publicPayload }, credit, { xpAwarded: true }, client);
        }
        if (contribution.user_id) await awardConfirmXp(client, contribution.user_id, contribution, { hasAudio: true });
        if (link) await safely(client, 'family quest', () => awardFamilyQuest(client, link.maker_id));
        return updated.rows[0];
      });
      return Response.json(row, { status: 200 });
    }

    const newStatus = action === 'accept' ? 'accepted' : 'rejected';
    // Wrapped in a transaction: previously the status UPDATE, the
    // word_variants insert, and the XP grant were three separate
    // unguarded writes, so a failure between them (e.g. insertVariant
    // throwing) left a contribution permanently 'accepted' with no variant
    // and no XP paid — an unfixable state with no transaction to roll back.
    const updatedRow = await withTransaction(async (client) => {
      const updated = await client.query(
        `UPDATE contributions SET status = $1, reviewer_id = $2, review_note = $3, reviewed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = $4
         RETURNING id, user_id, type, word_id, dialect, payload, reason, status, review_note, reviewed_at, created_at`,
        [newStatus, decoded.userId, note || null, id]
      );

      const audioClipId = contribution.payload?.audioClipId || null;
      if (action === 'accept') {
        if (contribution.type !== 'error_flag') {
          const contributorName = await resolveContributorName(contribution.user_id, client);
          // xpAwarded: true — the confirmed XP below pays out for this
          // variant, so the vote route must not pay it again if it also
          // crosses the upvote threshold.
          // A private recording (lib/voice.js) stays with the checkers: the
          // word goes public without it.
          const audioPrivate = contribution.payload?.audioPrivate === true;
          const { audioClipId: _clip, audioPrivate: _private, ...withoutAudio } = contribution.payload || {};
          const variantId = await insertVariant(audioPrivate ? { ...contribution, payload: withoutAudio } : contribution, contributorName, { xpAwarded: true }, client);

          // A new word submitted with its own recording: publish the clip
          // as the new card's first pronunciation. contribution_id is left
          // empty so removing just the recording later doesn't take the
          // word (and its XP) down with it; the recording bonus is paid
          // below, so votes on it pay nothing more.
          if (contribution.type === 'new_word' && audioClipId && !audioPrivate) {
            await client.query(
              `INSERT INTO word_variants (contribution_id, word_id, dialect, variant_type, payload, contributor_name, xp_awarded)
               VALUES (NULL, $1, $2, 'pronunciation', $3, $4, true)`,
              [communityWordId(variantId), contribution.dialect, JSON.stringify({ audioClipId }), contributorName]
            );
          }
        }

        await awardConfirmXp(client, contribution.user_id, contribution, { hasAudio: !!audioClipId });
      } else {
        // Turned down: return any "right away" XP the submission earned.
        await clawbackXp(client, contribution.id);
      }

      return updated.rows[0];
    });

    return Response.json(updatedRow, { status: 200 });
  } catch (err) {
    console.error('Error reviewing contribution:', err);
    return Response.json({ error: 'Failed to review contribution' }, { status: 500 });
  }
}
