# MARKET BRIEF — why v2 looks the way it does (research: Nov 2026)

## The landscape
| Segment | Players | What they do well | What they miss for our user |
|---|---|---|---|
| BR budgeting apps | Mobills (5M+ Android installs), Organizze, Minhas Economias; entry paid plans ~R$ 9,90/mês | Expense tracking, categories, Open Finance sync | Track the past; no step-by-step plan for each paycheck; single currency; built for monthly salary (CLT) |
| BR investment consolidators | Kinvo (BTG; 700k users / 48k paying at acquisition; free plan capped at 10 assets), Gorila (free up to 3 portfolios) | Portfolio consolidation, B3 integration, performance | Start where the money is already invested; nothing about how a small, irregular paycheck becomes an investment |
| US budgeting apps | YNAB $109/yr, Monarch Core $99.99/yr, Copilot $95–109/yr | Polished UX, zero-based budgeting, AI assistants | USD-only mindset; YNAB can't mix currencies in one budget; no BR investments, no BRL goals |
| Global accounts / remittance | Nomad (~3.5M users), Wise, Remitly, Taptap Send | Move money cheaply | Move money; don't plan it. Their content shows diaspora users "earn abroad and save in Brazil" |

## The audience
- Itamaraty counts ~2.07M Brazilians in the US in 2025 (≈5.3M abroad worldwide); the US census-based count is ~725k Brazil-born. Either way: a large, Portuguese-speaking, mobile-first community, heavily paid weekly/by the day (construction, cleaning, installation, delivery, routes).
- Pain (from the founder's own life, i.e. the first customer): income varies week to week; two currencies; rent in USD, dreams and investments in BRL; debts to settle in Brazil (Serasa agreements, consórcio); no app tells them "this Saturday, put this amount here, then here".

## Positioning (use this in all copy)
**"Cada pagamento vira patrimônio."** Primeira Geração is the weekly wealth system for people building the first fortune of their family. You type what you received; the cascade tells you exactly where each real/dólar goes, in order, and celebrates the discipline — not the market.

Differentiators to build and protect:
1. **The Cascade engine** — configurable ordered steps (rent, bills, debts, goal, reserve, investments) that work with weekly, biweekly, monthly or daily pay.
2. **Two-currency life, one plan** — USD (or EUR) income, BRL goals; the "money doesn't cross back" rule; fx captured per transfer.
3. **Behavior rewards** — streaks, check-ins, milestones for controllable behaviors (showing up, following the order, holding through drops).
4. **Dreams with dates** — apartment, car, return to Brazil; projected dates computed from real behavior.
5. **Lastro, the AI mentor** — reads check-ins, explains, encourages; never invents numbers, never recommends securities.

## Business model hypothesis (to be validated, not assumed)
- **Free:** 1 cascade, 3 goals, manual check-ins, single currency.
- **Pro:** ~R$ 19,90/mês or ~US$ 4,99/mês (annual with ~2 months off): unlimited goals, two currencies + fx history, Lastro AI, reports, data export.
- Billing: Stripe (cards, USD and BRL). Pix Automático is becoming the default recurring rail in Brazil — design the billing layer provider-agnostic so a Pix provider can be added later.
- Riskiest assumption: **people with variable income will do a weekly check-in for 8+ weeks.** Instrument it from day one: activation (first cascade executed), week-1/week-4/week-8 check-in retention, free→Pro conversion. Kill or pivot signal: < 25% of activated users still checking in at week 4.

## Implications for engineering
- The cascade rules that today are hard-coded for Tiago become **user configuration** with Tiago's setup as the first preset ("Brasileiro nos EUA, pagamento semanal").
- The landing must let a stranger **feel the cascade in 10 seconds without signing up** (interactive simulator), then convert to waitlist/signup.
- Analytics events for the funnel above are a product requirement, not an afterthought (privacy-friendly, no PII in events).
