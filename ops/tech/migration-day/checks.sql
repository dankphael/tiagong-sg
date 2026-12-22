-- Migration day: one check per group. Run the group's line after applying it;
-- it must return ok = true. Before the group it returns false. Read-only.

-- Group 1: elder-first (#75, #93)
SELECT COALESCE((to_regclass('public.reports') IS NOT NULL AND to_regclass('public.blocks') IS NOT NULL AND (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND ((table_name='users' AND column_name IN ('guidelines_accepted_at','terms_version','terms_accepted_at')) OR (table_name='messages' AND column_name='removed_at'))) = 4), false) AS ok;

-- Group 2: account and safety (#37, #36, #54, #65)
SELECT COALESCE((to_regclass('public.referral_daily') IS NOT NULL AND COALESCE((SELECT relrowsecurity FROM pg_class WHERE oid=to_regclass('public.push_subscriptions')), false) AND (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name IN ('birth_year','birth_month')) = 2 AND (SELECT COUNT(*) FROM pg_constraint WHERE conrelid=to_regclass('public.contributions') AND contype='f' AND pg_get_constraintdef(oid) LIKE 'FOREIGN KEY (reviewer_id)%') = 1 AND (SELECT confdeltype FROM pg_constraint WHERE conrelid=to_regclass('public.contributions') AND contype='f' AND pg_get_constraintdef(oid) LIKE 'FOREIGN KEY (reviewer_id)%') = 'n'), false) AS ok;

-- Group 3: word-check screen (#83)
SELECT COALESCE((to_regclass('public.entry_reviews') IS NOT NULL AND COALESCE((SELECT relrowsecurity FROM pg_class WHERE oid=to_regclass('public.entry_reviews')), false) AND (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name IN ('voice_public','voice_consent_at')) = 2), false) AS ok;

-- Group 4: public credit name (#117)
SELECT COALESCE(((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name IN ('credit_name_mode','credit_alias')) = 2 AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname='users_credit_name_mode_check') AND (SELECT column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='credit_name_mode') LIKE '''first''%' AND (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname='users_credit_name_mode_check') LIKE '%first%'), false) AS ok;

-- Group 5: family link and guest recording (#110, #115, #121)
SELECT COALESCE((to_regclass('public.family_links') IS NOT NULL AND COALESCE((SELECT relrowsecurity FROM pg_class WHERE oid=to_regclass('public.family_links')), false) AND (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='public' AND ((table_name='contributions' AND column_name='family_link_id') OR (table_name='family_links' AND column_name='credit_place'))) = 2 AND (SELECT is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='contributions' AND column_name='user_id') = 'YES' AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname='contributions_owner_or_guest')), false) AS ok;
-- Group 6: recordings per link label
SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='referral_daily' AND column_name='recordings') AS ok;
