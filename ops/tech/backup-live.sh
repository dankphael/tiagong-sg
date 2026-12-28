#!/bin/bash
# One backup of the live database, then a test restore on this Mac.
# How to use it: ops/tech/live-backup.md. Run by the owner only.
#
# Only reads the live database: pg_dump works in a read-only transaction, and
# the row counts run in one too. The connection string is asked for, never
# shown, written to a file, or put on a command line.
set -euo pipefail
umask 077

BIN="${PG_BIN:-/opt/homebrew/opt/postgresql@17/bin}"
[ -x "$BIN/pg_dump" ] || { echo "Postgres 17 isn't installed. Run: brew install postgresql@17"; exit 1; }

DIR="${BACKUP_ROOT:-$HOME/tiagong-backups}/$(date +%Y-%m-%d-%H%M%S)"
case "$DIR" in
  "$HOME"/Documents/*|"$HOME"/Desktop/*|*"Mobile Documents"*|*/CloudStorage/*)
    echo "Stopped: $DIR may sync to iCloud. Use a folder directly in your home folder."; exit 1 ;;
esac
mkdir -p "$DIR"
if git -C "$DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Stopped: $DIR is inside a code repository."; exit 1
fi

echo "Paste the Session pooler connection string, then press Return. Nothing will show."
read -rs URL
[[ "$URL" =~ ^postgres(ql)?://([^:/]+):(.+)@([^@:/]+)(:[0-9]+)?/([^?]+) ]] || { echo "That isn't a complete postgresql:// connection string. Nothing was done."; exit 1; }
decode() { local s="${1//\\/\\\\}"; printf '%b' "${s//%/\\x}"; }
export PGUSER="$(decode "${BASH_REMATCH[2]}")" PGPASSWORD="$(decode "${BASH_REMATCH[3]}")"
export PGHOST="${BASH_REMATCH[4]}" PGDATABASE="${BASH_REMATCH[6]}"
# 5432 is the session pooler. The site's own address may end in 6543, which pg_dump can't use.
export PGPORT="${BACKUP_PORT:-5432}" PGSSLMODE="${BACKUP_SSLMODE:-require}" PGCONNECT_TIMEOUT=20
unset URL

# Every table with its row count, plus the total size of the stored audio.
COUNTS="SELECT table_name || ' ' || (xpath('/row/n/text()', query_to_xml(format('SELECT count(*) AS n FROM public.%I', table_name), false, true, '')))[1]::text
  FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
  UNION ALL SELECT 'audio-characters ' || COALESCE(sum(length(data)), 0) FROM public.audio_clips ORDER BY 1"
counts() { "$BIN/psql" -X -q -At -v ON_ERROR_STOP=1 -c "BEGIN TRANSACTION READ ONLY; $COUNTS; COMMIT" "$@"; }

echo "1 of 4  Counting the live rows (read-only)…"
counts > "$DIR/live-counts.txt"
echo "2 of 4  Saving the backup (read-only)…"
"$BIN/pg_dump" --format=custom --schema=public --no-owner --no-privileges --file="$DIR/live.dump"
unset PGPASSWORD PGUSER PGHOST PGDATABASE PGPORT PGSSLMODE

echo "3 of 4  Restoring it into a temporary database on this Mac…"
# A short path: Postgres can't use a long one for its socket. No network port is opened.
TMP="$(mktemp -d /tmp/tgbk.XXXXXX)"
cleanup() { "$BIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; case "$TMP" in /tmp/tgbk.??????) rm -rf "$TMP" ;; esac; }
trap cleanup EXIT
"$BIN/initdb" -D "$TMP/data" -U restore --auth=trust --encoding=UTF8 --locale=C >/dev/null
"$BIN/pg_ctl" -D "$TMP/data" -w -l "$TMP/log" -o "-c listen_addresses='' -k $TMP" start >/dev/null
LOCAL=(-h "$TMP" -U restore -d restored)
"$BIN/createdb" -h "$TMP" -U restore restored
"$BIN/psql" -X -q "${LOCAL[@]}" -c 'DROP SCHEMA public CASCADE'
"$BIN/pg_restore" --exit-on-error --no-owner --no-privileges "${LOCAL[@]}" "$DIR/live.dump"

echo "4 of 4  Comparing it with live…"
counts "${LOCAL[@]}" > "$DIR/restored-counts.txt"
(cd "$DIR" && shasum -a 256 live.dump > live.dump.sha256)
if diff "$DIR/live-counts.txt" "$DIR/restored-counts.txt" > "$DIR/differences.txt"; then
  echo; echo "BACKUP OK. It restores, and every table matches live."
  grep -E '^(users|contributions|word_variants|audio_clips) ' "$DIR/live-counts.txt"
else
  echo; echo "CHECK NEEDED. It restores, but these counts differ (< live, > backup):"
  cat "$DIR/differences.txt"
  echo "A row or two more in the backup is normal if someone used the site meanwhile. Run it again to be sure."
fi
echo "Saved in: $DIR"
