import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sgToday } from '@/lib/time';
import { photoWords, wordOfTheDay } from '@/lib/wordOfDay.mjs';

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

// GET — today's word, so the home page doesn't have to download the whole
// 1.7 MB dictionary to show one word: { date, word }. `word` is null when the
// list can't be read, and the page then shows no card. ?photos=1 adds
// `photoWords`, for the signed-in page's "Can you say these?" cards.
export async function GET(request) {
  const withPhotos = new URL(request.url).searchParams.get('photos') === '1';
  const date = sgToday();
  let answer = { word: null };
  try {
    const [list, dictionary] = await loadFiles();
    const words = dictionary.words || [];
    answer = { word: wordOfTheDay(list, words, date), ...(withPhotos && { photoWords: photoWords(words) }) };
  } catch (err) {
    console.error('Word of the day could not be read:', err);
  }
  const maxAge = Math.min(3600, secondsToSgMidnight());
  return Response.json({ date, ...answer }, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${maxAge}` },
  });
}
