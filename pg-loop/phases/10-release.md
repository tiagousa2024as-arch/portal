# Phase 10 — Release candidate v2.0

## Tasks
- [ ] Remove legacy code paths that are fully replaced (keep the legacy data blob archived in a read-only table, documented).
- [ ] `docs/DEPLOY.md`: Vercel project settings, every env var (from `.env.example`), Supabase migration order, Stripe webhook URL, domain `primeirageracao.com.br` DNS steps, rollback plan (revert to tag `pg-v2-baseline`).
- [ ] `docs/RUNBOOK.md`: restore from backup, rotate keys, handle a failed webhook, handle an AI outage (app works without Lastro).
- [ ] `CHANGELOG.md` v2.0 and a short pt-BR "O que há de novo" screen shown once to existing users.
- [ ] Final regression against FEATURE-INVENTORY.md and the golden tests. Update README.

## Acceptance
- A human can deploy to a Vercel preview by following DEPLOY.md alone. All gates and e2e green. PROGRESS.md has a final "v2.0 ready — what needs the founder" list (keys, legal review, switching BILLING_ENABLED).
