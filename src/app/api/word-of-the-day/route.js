import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sgToday } from '@/lib/time';
import { wordsOfTheDay } from '@/lib/wordOfDay';

export const dynamic = 'force-dynamic';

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

// GET — today's word for each dialect, so the home page doesn't have to
// download the whole 1.7 MB dictionary to show one word. Answers
// { date, words: {} } when the curated list isn't deployed yet: the home
// page then shows no card.
export async function GET() {
  const date = sgToday();
  let words = {};
  try {
    const [list, dictionary] = await loadFiles();
    words = wordsOfTheDay(list, dictionary.words || [], date);
  } catch {
    words = {};
  }
  const maxAge = Math.min(3600, secondsToSgMidnight());
  return Response.json({ date, words }, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${maxAge}` },
  });
}
