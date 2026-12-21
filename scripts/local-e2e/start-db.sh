#!/bin/sh
# Starts the local test database: PGlite (Postgres in WebAssembly) on
# 127.0.0.1:54329, data kept in scripts/local-e2e/.data/. Nothing here can
# reach the live database. Stop with Ctrl-C; delete .data/ to start over.
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund
mkdir -p .data
exec npx pglite-server --db=.data/pgdata --host=127.0.0.1 --port="${E2E_DB_PORT:-54329}" --max-connections=10
