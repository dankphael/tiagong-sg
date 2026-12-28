#!/bin/sh
# Part 5 of the design prescription: builds this checkout, serves it on this
# computer with its own empty database of made-up people, and checks every
# assertion at 1280x800, 1440x900 and 390x844. Results: .data/part5/results.md
#
#   ./part5.sh                 everything
#   ./part5.sh -g "5.7"        only the lines that match
#   PART5_KEEP=1 ./part5.sh    reuse the last build
set -e
cd "$(dirname "$0")"
# Start from an empty environment: no live setting can reach the site.
[ -n "$PART5_CLEAN" ] || exec env -i PART5_CLEAN=1 SECTION7_PROOF="$SECTION7_PROOF" SUITE="${SUITE:-part5}" PART5_KEEP="$PART5_KEEP" PART5_DB_PORT="$PART5_DB_PORT" PART5_PORT="$PART5_PORT" PART5_WORKERS="${PART5_WORKERS:-5}" HOME="$HOME" PATH="$PATH" TMPDIR="${TMPDIR:-/tmp}" LANG=en_US.UTF-8 /bin/sh "$PWD/$(basename "$0")" "$@"
# Another copy of the repo may be running this too: set both to other free ports.
export E2E_DB_PORT=${PART5_DB_PORT:-54792} E2E_PORT=${PART5_PORT:-3792}
. ./env.sh
export JWT_SECRET="$(openssl rand -hex 32)" GUEST_RECORDING=off NEXT_PUBLIC_GOOGLE_CLIENT_ID=local-test-only
root=../..
if ls $root/.env* >/dev/null 2>&1; then echo "Refusing: this checkout has a .env file, which could hold live settings."; exit 1; fi
for port in $E2E_DB_PORT $E2E_PORT; do
  if nc -z 127.0.0.1 $port 2>/dev/null; then echo "Port $port is in use."; exit 1; fi
done
out="$PWD/.data/$SUITE"; mkdir -p "$out"
data="$(mktemp -d .data/part5-db-XXXXXX)"
db=; site=
clean() { trap - EXIT INT TERM; [ -z "$site" ] || kill $site 2>/dev/null || true; [ -z "$db" ] || kill $db 2>/dev/null || true; rm -rf "$data"; }
trap clean EXIT
trap 'exit 1' INT TERM
node node_modules/@electric-sql/pglite-socket/dist/scripts/server.js --db="$data/db" --host=127.0.0.1 --port=$E2E_DB_PORT -m 20 >"$data/db.log" 2>&1 & db=$!
until nc -z 127.0.0.1 $E2E_DB_PORT 2>/dev/null; do sleep 0.3; done
node setup.mjs >"$out/setup.log" || { cat "$out/setup.log"; exit 1; }
[ -n "$PART5_KEEP" ] || ( cd $root && npx next build >"$out/build.log" 2>&1 ) || { tail -20 "$out/build.log"; exit 1; }
( cd $root && exec node node_modules/next/dist/bin/next start -H 127.0.0.1 -p $E2E_PORT ) >"$out/site.log" 2>&1 & site=$!
export PART5_URL="http://127.0.0.1:$E2E_PORT" PART5_OUT="$out"
until curl -s -o /dev/null "$PART5_URL"; do kill -0 $site || exit 1; sleep 0.3; done
PART5_TOKENS="$(node -e "const j=require('jsonwebtoken');const t=(userId,email)=>j.sign({userId,email},process.env.JWT_SECRET,{expiresIn:'2h'});console.log(JSON.stringify({member:t(2,'member@local.test'),custodian:t(3,'custodian@local.test'),learner:t(4,'learner@local.test')}))")"
export PART5_TOKENS
# A member page's public address is made from this run's key.
PART5_MEMBER="$(node --no-warnings --input-type=module -e "import { memberCode } from '$PWD/$root/src/lib/memberCode.js'; console.log(memberCode(2))")"
export PART5_MEMBER
npx playwright test -c "$SUITE/playwright.config.mjs" "$@"
