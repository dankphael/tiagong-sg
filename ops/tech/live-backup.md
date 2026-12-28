# Backup of the live database before the migrations

For the owner, on launch day, before group 1 of `ops/tech/migration-day.md`. About 10 minutes. Written by the CTO, 23 Dec 2026. **Not run yet.**

It only reads the live database. The site stays up. The copy is saved on your Mac in `tiagong-backups`, in your home folder: outside iCloud (which syncs Documents and Desktop) and outside every code folder. It then restores the copy into a temporary database on your Mac and compares every table with live, so you know it works.

**The copy holds members' names, email addresses, messages and recordings.** Don't move it into Documents or Desktop, email it, or upload it. Check that FileVault is on: System Settings → Privacy & Security → FileVault.

## Steps

**1. Install Postgres 17** (once). It must be version 17, like the live database. This doesn't start anything on your Mac.

```bash
brew install postgresql@17
```

**2. Get the connection string.** Supabase → your project → **Connect** → **Session pooler** → copy the address. Replace `[YOUR-PASSWORD]` with the database password.

- **Don't reset the database password** if you can't find it. That would take the site down.
- Instead, look in Vercel → Settings → Environment Variables → `DATABASE_URL`. It holds the whole address with the password, and you can paste that as it is.
- Paste it only into Terminal in step 3. Never into a chat or a file.

**3. Run the backup.** It asks for the address. Nothing shows when you paste: that's on purpose.

```bash
bash ~/dev/tiagong-eng/ops/tech/backup-live.sh
```

(That folder holds `integration/next`. If it says "No such file", the folder needs updating: ask the GM.)

**4. Read the last lines.**

- **BACKUP OK:** go on to the migrations. Send the GM the lines with the counts; they hold no personal details.
- **CHECK NEEDED:** run step 3 again. If it still says so, stop and send the GM the differences.
- **Anything else:** stop. Don't start the migrations. Send the CTO the message, but check first that it doesn't contain the password.

The `word_variants` count is also the launch-day count the GM asked for.

## If we have to go back

First choice: each migration group has its own undo file (`migration-day.md`), which is quicker and keeps what members did since. The backup is for when data is lost.

Restoring into the live database replaces what's there. It needs the owner's yes and a plan for that day: the CTO checks what's missing in a local copy first, then restores only the tables that need it.

## Afterwards

Keep the folder until the launch has been stable for 30 days. Then delete it, because it holds personal details. The nightly encrypted backup (`backups.md`) is separate and still needs setting up.
