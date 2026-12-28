#!/bin/sh
# Builds the local test database from scratch: db/schema.sql, then every
# migration in supabase/migrations/ in filename order (each must be safe to
# run again on top of the schema), then the seed. Run start-db.sh first.
cd "$(dirname "$0")"
. ./env.sh
exec node setup.mjs "$@"
