# Phase 04 — Interactive first page (public landing)

Goal: a stranger understands and *feels* the product in 10 seconds, without signing up.

## Tasks
- [ ] Public route `/` (the logged-in app moves to `/app`). Sections: hero ("Cada pagamento vira patrimônio."), live **Cascade Simulator**, how it works (3 steps), who it's for (diaspora, weekly/daily pay, first generation), the behavior-reward idea, pricing (Free / Pro — from MARKET.md, flagged as "preço de lançamento"), FAQ, footer with Termos/Privacidade.
- [ ] Cascade Simulator (client component, uses `lib/domain/cascade` with a demo preset): user types "Quanto você recebeu esta semana?" (USD or BRL toggle), picks 2–4 boxes (aluguel, dívida, reserva, sonho, investimento), and watches the money fill each box in order with a smooth, accessible animation; a summary line ("Em 26 semanas assim, sua reserva fica pronta em …") computed by the domain layer. Works with keyboard and screen reader; respects reduced motion.
- [ ] "Ver demonstração" opens the real app in demo mode with seeded fake data (read-only, clearly labeled, no account).
- [ ] Waitlist/signup CTA: email capture stored in Supabase `waitlist` (RLS: insert-only for anon, unique email, rate-limited, honeypot). Confirmation state. If auth (phase 05) is live, CTA goes straight to signup.
- [ ] SEO: metadata, Open Graph image (generated), `sitemap.xml`, `robots.txt`, JSON-LD `SoftwareApplication`. pt-BR default, `en` ready.
- [ ] Analytics events (privacy-friendly, no PII): `landing_view`, `simulator_used`, `demo_opened`, `waitlist_joined`.

## Acceptance
- Every button and link on `/` works. Landing first-load JS < 170 KB gzip, Lighthouse mobile ≥ 90 on Performance, Accessibility, Best Practices, SEO.
- e2e: type a paycheck → boxes fill → CTA → waitlist success, on iPhone and Android viewports.
