import { query, withTransaction } from '@/lib/db';
import { requireActiveAuth } from '@/lib/auth';
import { assertUnderLimit } from '@/lib/rateLimit';
import { requireGuidelines, guidelinesResponse } from '@/lib/safety';
import { insertVariant, resolveContributorName } from '@/lib/variants';
import { awardSubmitXp } from '@/lib/contribXp';
import { CONTRIBUTIONS_PER_HOUR } from '@/data/contribRules';
import { getEntry, entryHash } from '@/lib/review';

// POST — "Fix this word": a custodian of the word's dialect (or an admin)
// corrects its characters, romanisation or meaning in one go.
// { entryId, characters, romanisation, english, note? }
//
// dictionary.json is a file, so nothing here rewrites it. Each changed part
// is published beside the word as a "Custodian's fix", and the word goes on
// the CLO's "Needs a fix" list (/admin/fixes) with the proposed values. Once
// the file is updated, entryHash changes and the fix leaves the list.
const PARTS = [
  { key: 'characters', field: 'spelling', problem: 'word', max: 60, now: e => e.headword?.traditional || '' },
  { key: 'romanisation', field: 'romanisation', problem: 'sound', max: 120, now: e => e.headword?.romanized || '' },
  { key: 'english', field: 'definition', problem: 'meaning', max: 300, now: e => e.definitions?.[0]?.english || '' },
];

export async function POST(req) {
  const { error, status, decoded } = await requireActiveAuth(req);
  if (error) return Response.json({ error }, { status });
  const userId = decoded.userId;
  try {
    const body = await req.json().catch(() => ({}));
    const entry = getEntry(body?.entryId);
    if (!entry) return Response.json({ error: 'That word is no longer in the dictionary' }, { status: 404 });

    const me = (await query(`SELECT custodian_dialects, account_type FROM users WHERE id = $1`, [userId])).rows[0];
    const custodian = (me?.custodian_dialects || []).includes(entry.dialect);
    if (!custodian && me?.account_type !== 'admin') {
      return Response.json({ error: 'Only custodians of this dialect can fix words' }, { status: 403 });
    }
    const g = await requireGuidelines(userId);
    if (g) return guidelinesResponse(g);

    const changes = [];
    for (const p of PARTS) {
      if (typeof body[p.key] !== 'string') continue;
      const value = body[p.key].trim().normalize('NFC');
      if (!value || value === p.now(entry).trim().normalize('NFC')) continue;
      if (value.length > p.max) return Response.json({ error: 'That is too long' }, { status: 400 });
      changes.push({ ...p, value });
    }
    if (!changes.length) return Response.json({ error: 'Nothing has changed' }, { status: 400 });
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) || null : null;

    const limited = await assertUnderLimit({ userId, table: 'contributions', windowMs: 60 * 60 * 1000, max: CONTRIBUTIONS_PER_HOUR });
    if (limited) return Response.json({ error: limited.error }, { status: limited.status });

    const hash = entryHash(entry);
    const xpAwarded = await withTransaction(async (client) => {
      const name = await resolveContributorName(userId, client);
      let xp = 0;
      for (const c of changes) {
        const { rows } = await client.query(
          `INSERT INTO contributions (user_id, type, word_id, dialect, payload, reason, status)
           VALUES ($1, 'correction', $2, $3, $4, 'custodian fix', 'published')
           RETURNING id, user_id, type, word_id, dialect, payload, status`,
          [userId, entry.id, entry.dialect, JSON.stringify({
            field: c.field, proposedValue: c.value, currentValue: c.now(entry), contextNote: note, fix: true, entryHash: hash,
          })]
        );
        await insertVariant(rows[0], name, {}, client);
        xp += (await awardSubmitXp(client, userId, rows[0])) || 0;
      }
      await client.query(
        `INSERT INTO entry_reviews (entry_id, entry_hash, dialect, reviewer_id, screen, counted, answer, problem)
         VALUES ($1, $2, $3, $4, 'full', $5, 'not_quite', $6)`,
        [entry.id, hash, entry.dialect, userId, custodian, changes[0].problem]
      );
      return xp;
    });
    return Response.json({ saved: changes.map(c => c.field), xpAwarded }, { status: 201 });
  } catch (err) {
    console.error('Error saving a fix:', err);
    return Response.json({ error: "Couldn't save that. Please try again." }, { status: 500 });
  }
}
