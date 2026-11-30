# Phase 05 — Accounts & multi-tenancy (without losing Tiago's data)

Goal: anyone can create an account; every user sees only their data; Tiago keeps everything.

## Tasks
- [ ] Supabase Auth: email magic link + Google OAuth (Apple sign-in behind a flag). Replace the signed-cookie password gate with session auth via `@supabase/ssr`. Middleware protects `/app/**`.
- [ ] Normalized schema with migrations in `supabase/migrations/`: `profiles`, `cascade_configs`, `cascade_steps`, `paychecks`, `allocations_executed`, `goals` (dreams/caixinhas), `debts`, `holdings`, `fx_rates`, `checkins`, `checkin_answers`, `ai_memories`, `subscriptions`. Every table: `user_id uuid references auth.users`, timestamps, RLS ON with select/insert/update/delete policies `user_id = auth.uid()`.
- [ ] RLS tests (SQL or Vitest against local Supabase): user A cannot read/write user B's rows on every table.
- [ ] Migration of the legacy state: script `scripts/migrate-legacy.ts` that reads the backup/current blob and writes it into the new tables under Tiago's user id (idempotent, dry-run mode, prints a diff summary). Keep the legacy blob untouched (read-only) until phase 10.
- [ ] Onboarding wizard for new users (≤ 2 minutes, skippable, resumable): country & currencies, pay frequency (weekly/biweekly/monthly/daily) and pay day, fixed bills, debts (optional), first dream, reserve target, preset choice ("Brasileiro nos EUA – semanal" = Tiago's preset, "CLT mensal", "Autônomo/variável"). Produces a cascade config.
- [ ] Account settings: profile, currencies, theme, language, **export my data (JSON)**, **delete my account** (LGPD).

## Acceptance
- Tiago logs in with his email and sees the same numbers as before (verified against FEATURE-INVENTORY and golden tests).
- A brand-new user can sign up on a phone, finish onboarding and see their first cascade plan.
- RLS tests green for every table. No service-role key in any client bundle (add a build test).
