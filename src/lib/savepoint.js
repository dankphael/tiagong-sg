// Runs one optional step of a transaction inside a savepoint: if it fails,
// only that step is rolled back and skipped (and logged), never the work it
// rides along with. Used for rewards (XP, streaks) attached to a submission:
// losing a reward is better than losing the contribution. Returns
// `fallback` when the step fails.
export async function safely(client, label, fn, fallback = 0) {
  await client.query('SAVEPOINT optional_step');
  try {
    const result = await fn();
    await client.query('RELEASE SAVEPOINT optional_step');
    return result;
  } catch (err) {
    await client.query('ROLLBACK TO SAVEPOINT optional_step');
    console.error(`Optional step (${label}) skipped:`, err);
    return fallback;
  }
}
