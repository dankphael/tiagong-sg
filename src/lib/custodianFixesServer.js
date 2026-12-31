import { query } from "@/lib/db";
import { applyCustodianFixes } from "@/lib/custodianFixes";
import { listWordIds } from "@/lib/sprintVoices";

// Fetches active custodian fixes from Postgres for one or more word_ids so
// server-rendered pages (/record/[id], /record/[dialect]/[concept], /word/[id])
// immediately show the custodian's fix instead of the original AI draft.
export async function getEntryWithCustodianFixes(entry) {
  if (!entry?.id) return entry;
  try {
    const { rows } = await query(
      `SELECT wv.id, wv.word_id, wv.dialect, wv.variant_type, wv.payload, wv.contributor_name, wv.created_at,
              COALESCE(rv.up, 0) - COALESCE(rv.down, 0) AS score
         FROM word_variants wv
         LEFT JOIN (
           SELECT variant_id,
                  COUNT(*) FILTER (WHERE value = 1) AS up,
                  COUNT(*) FILTER (WHERE value = -1) AS down
             FROM recording_votes GROUP BY variant_id
         ) rv ON rv.variant_id = wv.id
        WHERE wv.word_id = $1
          AND wv.payload->>'fix' = 'true'
        ORDER BY wv.created_at ASC`,
      [entry.id]
    );
    if (!rows.length) return entry;
    return applyCustodianFixes(entry, rows.map(r => ({ ...r, score: Number(r.score || 0) })));
  } catch {
    return entry;
  }
}

// Applies any custodian fixes from a sprint card's mapped dictionary entry.
export async function getSprintCardWithCustodianFixes(dialectId, card) {
  if (!card?.id) return card;
  const ids = listWordIds(dialectId, card.id);
  if (!ids.length) return card;
  try {
    const { rows } = await query(
      `SELECT wv.id, wv.word_id, wv.dialect, wv.variant_type, wv.payload, wv.contributor_name, wv.created_at,
              COALESCE(rv.up, 0) - COALESCE(rv.down, 0) AS score
         FROM word_variants wv
         LEFT JOIN (
           SELECT variant_id,
                  COUNT(*) FILTER (WHERE value = 1) AS up,
                  COUNT(*) FILTER (WHERE value = -1) AS down
             FROM recording_votes GROUP BY variant_id
         ) rv ON rv.variant_id = wv.id
        WHERE wv.word_id = ANY($1::text[])
          AND wv.dialect = $2
          AND wv.payload->>'fix' = 'true'
        ORDER BY wv.created_at ASC`,
      [ids, dialectId]
    );
    if (!rows.length) return card;
    const patched = applyCustodianFixes(
      {
        id: card.id,
        headword: { traditional: card.characters || "", romanized: card.romanisation || "" },
        definitions: [{ english: card.english || "" }],
      },
      rows.map(r => ({ ...r, score: Number(r.score || 0) }))
    );
    return {
      ...card,
      characters: patched.headword?.traditional || card.characters,
      romanisation: patched.headword?.romanized || card.romanisation,
      english: patched.definitions?.[0]?.english || card.english,
    };
  } catch {
    return card;
  }
}
