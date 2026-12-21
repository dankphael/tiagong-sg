# Sourced by setup.sh and app.sh. Local-only values: a throwaway JWT secret
# and the local PGlite database. These override any .env.local, because
# Next.js never replaces a variable that is already set in the environment.
export DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:${E2E_DB_PORT:-54329}/postgres?sslmode=disable"
export JWT_SECRET="local-e2e-only-not-a-real-secret"
# Vercel runs in UTC. created_at etc. are timestamps without a zone, so any
# other zone here would shift them.
export TZ="UTC"
export NEXT_PUBLIC_SITE_URL="http://localhost:${E2E_PORT:-3124}"
