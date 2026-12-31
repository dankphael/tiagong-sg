import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { query } from '@/lib/db';
import { sgToday } from '@/lib/time';
import { photoWords, wordOfTheDay } from '@/lib/wordOfDay.mjs';
import { withSameWords } from '@/lib/sprintVoices';

export const dynamic = 'force-dynamic';

async function loadRecordedWordIds() {
  try {
    const { rows } = await query(
      `SELECT wv.dialect, wv.word_id
         FROM word_variants wv
         LEFT JOIN (
           SELECT variant_id, COALESCE(SUM(value), 0) AS score
             FROM recording_votes GROUP BY variant_id
         ) rv ON rv.variant_id = wv.id
        WHERE wv.variant_type = 'pronunciation'
          AND wv.word_id IS NOT NULL
          AND wv.payload->>'audioClipId' IS NOT NULL
          AND COALESCE(rv.score, 0) > -3`
    );
    const byDialect = new Map();
    for (const r of rows) {
      if (!byDialect.has(r.dialect)) byDialect.set(r.dialect, []);
      byDialect.get(r.dialect).push(r.word_id);
    }
    const all = new Set();
    for (const [dialect, ids] of byDialect) {
      for (const id of withSameWords(dialect, ids)) all.add(id);
    }
    return all;
  } catch (err) {
    console.error('Could not load recorded word ids for word-of-the-day:', err?.message);
    return null;
  }
}

// Parsed once per server instance. The files only change on deploy.
let filesPromise = null;
function loadFiles() {
  if (!filesPromise) {
    const dir = path.join(process.cwd(), 'public');
    filesPromise = Promise.all([
      readFile(path.join(dir, 'word-of-the-day.json'), 'utf8').then(JSON.parse),
      readFile(path.join(dir, 'dictionary.json'), 'utf8').then(JSON.parse),
    ]).catch(err => { filesPromise = null; throw err; });
  }
  return filesPromise;
}

// Seconds until the next midnight in Singapore (UTC+8, no daylight saving).
function secondsToSgMidnight(now = Date.now()) {
  const sgMs = now + 8 * 3_600_000;
  return Math.max(60, Math.ceil((86_400_000 - (sgMs % 86_400_000)) / 1000));
}

// GET — today's word, so the home page doesn't have to download the whole
// 1.7 MB dictionary to show one word: { date, word }. `word` is null when the
// list can't be read, and the page then shows no card. ?photos=1 adds
// `photoWords`, for the signed-in page's "Can you say these?" cards.
export async function GET(request) {
  const withPhotos = new URL(request.url).searchParams.get('photos') === '1';
  const date = sgToday();
  let answer = { word: null };
  try {
    const [[list, dictionary], recordedIds] = await Promise.all([loadFiles(), loadRecordedWordIds()]);
    const words = dictionary.words || [];
    answer = { word: wordOfTheDay(list, words, date, recordedIds), ...(withPhotos && { photoWords: photoWords(words) }) };
  } catch (err) {
    console.error('Word of the day could not be read:', err);
  }
  const maxAge = Math.min(3600, secondsToSgMidnight());
  return Response.json({ date, ...answer }, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${maxAge}` },
  });
}
