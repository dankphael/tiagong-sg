-- Places where db/schema.sql (and api/init-db) differ from the live database,
-- as the app's own code shows. Applied after the migrations so the local
-- database matches what the code expects. Each should become a fix to
-- db/schema.sql; delete the line here once that lands.

-- users.last_daily_date is a DATE on live (commit 7acbde3; src/lib/streak.js,
-- api/auth/me uses to_char(last_daily_date, 'YYYY-MM-DD')). schema.sql and
-- init-db still say VARCHAR(20), and /api/auth/me fails with 42883 on that.
ALTER TABLE users ALTER COLUMN last_daily_date TYPE DATE USING NULLIF(last_daily_date::text, '')::date;
