-- Close push_subscriptions to Supabase's public API.
--
-- Every other table has row-level security on with no policies, so only the
-- server (DATABASE_URL, the table owner) can read or write it. The App
-- Phase 1 migration created push_subscriptions without it, which would let
-- anyone holding the project's public "anon" key read each device's push
-- address and keys, and so send notifications to members. No rows existed
-- when this was found (2026-12-19). The site itself is unaffected: it
-- connects as the table owner, which row-level security does not restrict.

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
