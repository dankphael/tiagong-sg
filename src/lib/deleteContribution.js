import { clawbackXp } from '@/lib/contribXp';

// Deletes a contribution for good: its XP is taken back, and its public
// variant, its audio and the row itself go. Takes a transaction client; the
// caller has already checked who's asking.
export async function deleteContribution(client, id) {
  await clawbackXp(client, id);
  await client.query(`DELETE FROM word_variants WHERE contribution_id = $1`, [id]);
  await client.query(`DELETE FROM audio_clips WHERE contribution_id = $1`, [id]);
  await client.query(`DELETE FROM contributions WHERE id = $1`, [id]);
}
