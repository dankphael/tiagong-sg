-- Migration day, group 6: recordings per link label. Run after group 2.
-- Safe to run twice. Run it in the Supabase SQL editor.

-- ===== 20261221040000_referral_recordings.sql =====
-- Recordings per ?from= label (GM, 2026-12-21), as daily totals like the
-- visits and sign-ups in 20261219120000_referral_counts.sql, which must be
-- applied first. No person, IP, cookie or recording id. Safe to run twice.
-- Not applied: the owner applies it.
ALTER TABLE referral_daily ADD COLUMN IF NOT EXISTS recordings INT NOT NULL DEFAULT 0;
