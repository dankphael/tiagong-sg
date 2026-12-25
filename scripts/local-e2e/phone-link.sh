#!/bin/sh
# The secure link for the owner's phone test. Run it only at the time the
# owner picked, with phone-test.sh already saying Ready. A temporary
# Cloudflare address, no login and no background service. It points only at
# the phone test, and closes on Ctrl-C or after 60 minutes.
cd "$(dirname "$0")/../.."
page="$(cd public && ls phone-test-*.html 2>/dev/null)"
[ -n "$page" ] && curl -sf "http://127.0.0.1:3790/$page" | grep -q "tiagongSG phone test" || { echo "The phone test isn't running. Start phone-test.sh first."; exit 1; }
echo "Send the owner the https address below, with /$page added to the end."
[ "$1" = "--check" ] && exit 0
exec perl -e 'alarm 3600; exec @ARGV' cloudflared tunnel --no-autoupdate --url http://127.0.0.1:3790
