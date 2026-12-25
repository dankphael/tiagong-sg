import { redirect } from 'next/navigation';
import { dictionaryWords, recordedIds } from '@/lib/needsVoice';
import { sprintDialects } from '@/lib/sprint';
import { dialects } from '@/data/staticData';

// GET /record/start/<dialect>: "Record a word in Hakka" from /contribute.
// A dialect on the 100-word list opens that list. The others open one
// everyday word that has no recording yet.
export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  const { dialect } = await params;
  if (!dialects.some(d => d.id === dialect)) redirect('/contribute');
  if (sprintDialects().includes(dialect)) redirect(`/sprint/${dialect}`);

  let recorded = new Set();
  try {
    recorded = await recordedIds(dialect);
  } catch (err) {
    console.error('Error reading recorded words:', err); // any word will do
  }
  const { all: words, everyday } = dictionaryWords(dialect);
  const pool = [everyday.filter(w => !recorded.has(w.id)), words.filter(w => !recorded.has(w.id)), words].find(l => l.length);
  if (!pool) redirect('/contribute');
  redirect(`/record/${pool[Math.floor(Math.random() * Math.min(pool.length, 30))].id}`);
}
