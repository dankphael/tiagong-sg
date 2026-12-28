#!/bin/sh
# The owner's phone test (ops/tech/launch/phone-test.md): a finished build of
# this checkout on http://localhost:3790, with its own empty database of
# made-up people. It opens nothing to the internet: the secure link is a
# separate step in that file. Ctrl-C stops it and deletes the recordings.
set -e
cd "$(dirname "$0")"
# Start again with an empty environment, so no setting from this Terminal
# (a live database, a key) can reach the test site.
[ -n "$PHONE_TEST_CLEAN" ] || exec env -i PHONE_TEST_CLEAN=1 HOME="$HOME" PATH="$PATH" TMPDIR="${TMPDIR:-/tmp}" LANG="${LANG:-en_US.UTF-8}" /bin/sh "$PWD/$(basename "$0")"
export E2E_DB_PORT=54790 E2E_PORT=3790
. ./env.sh
# env.sh's secret is in this public repo, so use one made up for this run.
export JWT_SECRET="$(openssl rand -hex 32)" GUEST_RECORDING=off
root=../..
if ls $root/.env* >/dev/null 2>&1; then echo "Refusing: this checkout has a .env file, which could hold live settings. Use a clean checkout."; exit 1; fi
for port in $E2E_DB_PORT $E2E_PORT; do
  if nc -z 127.0.0.1 $port 2>/dev/null; then echo "Port $port is in use. Is a phone test already running?"; exit 1; fi
done
[ -d node_modules ] || npm install --no-audit --no-fund
mkdir -p .data
data="$(mktemp -d .data/phone-XXXXXX)"
page="phone-test-$(openssl rand -hex 6).html"
db=; site=
clean() { trap - EXIT INT TERM; [ -z "$site" ] || kill $site 2>/dev/null || true; [ -z "$db" ] || kill $db 2>/dev/null || true; rm -f "$root/public/$page"; rm -rf "$data"; echo "Stopped. The test recordings are deleted."; }
trap clean EXIT
trap 'exit 0' INT TERM

node node_modules/@electric-sql/pglite-socket/dist/scripts/server.js --db="$data/db" --host=127.0.0.1 --port=$E2E_DB_PORT -m 10 >"$data/db.log" 2>&1 & db=$!
until nc -z 127.0.0.1 $E2E_DB_PORT 2>/dev/null; do sleep 0.5; done
node setup.mjs >"$data/setup.log" || { cat "$data/setup.log"; exit 1; }
node phone-test.mjs "$root/public/$page"
cd $root
echo "Building (about a minute)…"
npx next build >"scripts/local-e2e/$data/build.log" 2>&1 || { tail -20 "scripts/local-e2e/$data/build.log"; exit 1; }
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $E2E_PORT >"scripts/local-e2e/$data/site.log" 2>&1 & site=$!
cd scripts/local-e2e
until curl -s -o /dev/null "http://localhost:$E2E_PORT/$page"; do kill -0 $site || exit 1; sleep 0.5; done
echo "Ready: http://localhost:$E2E_PORT/$page"
wait $site
