# Phase 09 — Quality, security & performance hardening

## Tasks
- [ ] Security headers (CSP with nonces, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors none). Rate limiting on auth, waitlist, AI, webhook routes. Zod on every API body. `npm audit` high/critical = 0.
- [ ] Error monitoring hook (Sentry or equivalent, behind env; scrub PII and amounts) and structured server logs.
- [ ] Playwright suite: landing, simulator, signup (mocked email), onboarding, payday cascade, check-in, upgrade (Stripe test mode mocked), export & delete account — on iPhone 14, Pixel 7 and desktop projects. axe checks inside e2e.
- [ ] Lighthouse CI budgets in CI for `/` and `/app` (mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95 (landing).
- [ ] Bundle analysis; code-split heavy charts; images via `next/image`; fonts self-hosted.
- [ ] Offline & flaky network: payday screen queues "done" marks and syncs when back online, with clear status.
- [ ] i18n completeness check: no hard-coded user-facing strings outside the dictionary (lint rule or test).

## Acceptance
- All gates + `test:e2e` green. CI enforces Lighthouse budgets. Zero serious axe violations.
