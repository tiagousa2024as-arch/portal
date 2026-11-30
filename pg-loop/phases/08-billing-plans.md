# Phase 08 — Plans & billing (ready to sell, off by default)

Goal: other people can buy Primeira Geração Pro. Billing is fully built but behind `BILLING_ENABLED=false` until the founder switches it on.

## Tasks
- [ ] `lib/entitlements.ts`: plan → features/limits (goals, currencies, AI quota, export). All gating goes through it (server + client). Tiago's account is flagged `founder` (Pro forever).
- [ ] Stripe Checkout (subscription, monthly + annual, BRL and USD prices from env price IDs), Customer Portal for cancel/upgrade/payment method, webhooks (`checkout.session.completed`, `customer.subscription.updated/deleted`, `invoice.payment_failed`) verified by signature and idempotent, writing `subscriptions`.
- [ ] Provider-agnostic `BillingProvider` interface so Pix Automático (e.g. via a Brazilian PSP) can be added later without touching the UI.
- [ ] Pricing page + in-app upgrade sheet + trial (14 days Pro, no card) + downgrade behavior that never deletes user data.
- [ ] Legal pages in pt-BR: Termos de Uso, Política de Privacidade (LGPD: controller, data collected, purpose, retention, rights, contact), and the "não é recomendação de investimento" notice. Mark them clearly as drafts for legal review.
- [ ] Admin page (founder only): users count, activation, week-1/4/8 check-in retention, plan mix, MRR from `subscriptions`. No PII beyond email.

## Acceptance
- With Stripe test keys: subscribe → Pro features unlock → cancel in portal → downgrades at period end. Webhook replay is idempotent (test).
- With `BILLING_ENABLED=false`: no pricing CTA that leads to a broken checkout; everything else works.
