# Database backups

CTO. Decided 2026-12-19 by the GM for the owner: a free nightly encrypted dump
via GitHub Actions, not Supabase Pro. Workflow: `.github/workflows/db-backup.yml`
(parked at `ops/tech/db-backup.yml` until it can be moved there, see PR).

## How it works

- Every night at 3 am Singapore time, GitHub runs `pg_dump` (Postgres 17, the
  same version as the live database) on our `public` schema, which holds every
  table the site uses.
- The dump is **encrypted on the runner** with the owner's **public** key, using
  [age](https://age-encryption.org). Only the encrypted file is kept, as a
  workflow artifact, for **30 days**. The repo is public, so anyone signed in to
  GitHub could download the file, but without the owner's private key it can't
  be read.
- Nothing secret is printed in the logs. If the job fails, GitHub emails the
  owner (the account that last changed the workflow file).

## One-time set-up (owner, about 10 minutes)

1. **Make the key pair** on your Mac, in Terminal:
   ```bash
   brew install age
   age-keygen -o tiagongsg-backup-key.txt
   ```
   It prints `Public key: age1…`. The file holds the **private** key.
   - Put the file in your password manager (as an attachment or secure note),
     and keep one offline copy, for example on a USB stick at home.
   - Then delete it from the Mac.
   - **If this key is lost, every backup is useless.** Nobody can recover it:
     not Google, not GitHub, not the CTO.
2. **Get the connection string for the backup:** Supabase dashboard → Connect →
   **Session pooler** (port 5432). GitHub's machines can't reach the "Direct
   connection" address, and the "Transaction pooler" (port 6543) doesn't work
   with `pg_dump`.
3. **Add them to GitHub:** repo Settings → Secrets and variables → Actions:
   - Add a new repository **secret** `BACKUP_DATABASE_URL` set to that
     connection string, with the password filled in. Paste it only there,
     never in a file or chat.
   - On the **Variables** tab, add a new variable `BACKUP_AGE_RECIPIENT` set to
     the `age1…` public key. This one isn't secret.
4. **Test it:** Actions → "Nightly database backup" → Run workflow, once.
   Check that it finishes green and has an artifact.

## Restoring (CTO, or the owner following these steps)

```bash
# 1. Download the artifact from the GitHub Actions run, and unzip it.
# 2. Decrypt it with the private key:
age --decrypt -i tiagongsg-backup-key.txt -o db.dump tiagongsg-YYYY-MM-DD.dump.age
# 3. Restore into a local test database first, never straight into live:
createdb tiagong_restore
pg_restore --no-owner --no-privileges -d tiagong_restore db.dump
```

Restoring into the **live** database is a live database change. It needs the
owner's yes, and it should be planned first: which tables, and from which
night.

## Monthly restore drill (CTO, in the first Monday check-in of each month)

1. The owner decrypts the latest backup. The private key never leaves the owner.
2. The CTO restores it into a local database and compares the row counts with
   the live tables.
3. The CTO records the result in the status note.

A backup that has never been restored isn't proven to work.

## Limits

- **30 days of history**, one copy a night. Anything older than 30 days is
  gone.
- It doesn't cover Supabase's own settings (auth, storage). We don't use them:
  the site keeps everything in `public`.
- GitHub turns off scheduled workflows in a public repo after **60 days with no
  commits**. Any commit turns them back on.
