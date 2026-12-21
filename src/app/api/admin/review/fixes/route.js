import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/adminAuth';
import { getEntry, entryHash } from '@/lib/review';

// GET ?format=csv — the "Needs a fix" list for the CLO's weekly fix run:
// every word someone answered "Not quite" for (members and custodians),
// counting only answers about the entry as it is today. Most-flagged first.
export async function GET(req) {
  const { error, status } = await requireAdmin(req);
  if (error) return Response.json({ error }, { status });

  try {
    const { rows } = await query(
      `SELECT er.entry_id, er.entry_hash, er.dialect, er.problem, er.others_say_it_too, er.counted,
              er.recording_id, er.created_at
         FROM entry_reviews er
        WHERE er.answer = 'not_quite'
        ORDER BY er.created_at DESC`
    );
    // What custodians typed in "Fix this word" (api/review/fix), unless it
    // was removed since. Newest first.
    const fixes = await query(
      `SELECT c.word_id, c.payload FROM contributions c
        WHERE c.type = 'correction' AND c.status = 'published' AND c.payload->>'fix' = 'true'
        ORDER BY c.created_at DESC`
    );
    const proposed = new Map();
    for (const { word_id, payload } of fixes.rows) {
      const entry = getEntry(word_id);
      if (!entry || payload.entryHash !== entryHash(entry)) continue;
      const cur = proposed.get(word_id) || { spelling: [], romanisation: [], definition: [], notes: [] };
      if (cur[payload.field] && !cur[payload.field].includes(payload.proposedValue)) cur[payload.field].push(payload.proposedValue);
      if (payload.contextNote && !cur.notes.includes(payload.contextNote)) cur.notes.push(payload.contextNote);
      proposed.set(word_id, cur);
    }
    const byEntry = new Map();
    for (const r of rows) {
      const entry = getEntry(r.entry_id);
      if (!entry || entryHash(entry) !== String(r.entry_hash).trim()) continue; // already fixed or withdrawn
      const cur = byEntry.get(r.entry_id) || {
        entryId: r.entry_id,
        dialect: r.dialect,
        characters: entry.headword?.traditional || '',
        romanisation: entry.headword?.romanized || '',
        english: entry.definitions?.[0]?.english || '',
        notQuite: 0, byCustodians: 0, word: 0, sound: 0, meaning: 0, alsoSaid: 0,
        recordings: [], latest: r.created_at,
        proposed: proposed.get(r.entry_id) || null,
      };
      cur.notQuite += 1;
      if (r.counted) cur.byCustodians += 1;
      if (r.problem) cur[r.problem] += 1;
      if (r.others_say_it_too) cur.alsoSaid += 1;
      if (r.recording_id) cur.recordings.push(r.recording_id);
      byEntry.set(r.entry_id, cur);
    }
    const list = [...byEntry.values()].sort((a, b) => b.byCustodians - a.byCustodians || b.notQuite - a.notQuite);

    if (new URL(req.url).searchParams.get('format') === 'csv') {
      const cols = ['entryId', 'dialect', 'characters', 'romanisation', 'english', 'notQuite', 'byCustodians', 'word', 'sound', 'meaning', 'alsoSaid', 'recordings'];
      const fixCols = { proposedCharacters: 'spelling', proposedRomanisation: 'romanisation', proposedMeaning: 'definition', fixNotes: 'notes' };
      const esc = v => `"${String(Array.isArray(v) ? v.join(' ') : v ?? '').replace(/"/g, '""')}"`;
      const csv = [[...cols, ...Object.keys(fixCols)].join(','), ...list.map(r => [...cols.map(c => esc(r[c])), ...Object.values(fixCols).map(f => esc((r.proposed?.[f] || []).join(' | ')))].join(','))].join('\n');
      return new Response(csv, {
        headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="needs-a-fix.csv"' },
      });
    }
    return Response.json(list);
  } catch (err) {
    console.error('Error loading the fix list:', err);
    return Response.json({ error: 'Failed to load' }, { status: 500 });
  }
}
