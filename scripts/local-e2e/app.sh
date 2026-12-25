#!/bin/sh
# Runs the app against the local test database on http://localhost:3124.
cd "$(dirname "$0")"
. ./env.sh
cd ../..
exec npx next dev -p "${E2E_PORT:-3124}"
