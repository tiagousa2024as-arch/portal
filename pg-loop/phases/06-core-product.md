# Phase 06 — Core product, 100% functional for everyone

Goal: the weekly loop is delightful and every control works, for Tiago and for any customer.

## Tasks
- [ ] **Início (Home):** this week's status, next action ("Sábado: execute a cascata"), reserve/dream progress, streak, current phase (Construção/Crescimento/Liberdade). Pull-to-refresh feel on mobile.
- [ ] **Pagamento (Payday):** enter amount received (currency + optional fx rate) → engine shows the ordered plan with reasons → user marks each transfer done (optimistic UI, undo) → "Executei a cascata" closes the week. Handles rent week, bonus week, zero-income week gracefully.
- [ ] **Cascade builder:** reorder steps (drag on desktop, move up/down buttons + long-press on mobile, keyboard accessible), edit targets, add/remove steps, live preview of a sample paycheck.
- [ ] **Check-in:** the weekly questions (keep Tiago's 6, make the set configurable), saved per week, streak updated, short celebration that respects reduced motion.
- [ ] **Patrimônio:** goals/caixinhas, holdings (manual entry + brapi quotes server-side with caching), allocation targets vs current, contribution suggestion per class computed by `allocation.ts` with the compliance disclaimer.
- [ ] **Dívidas:** agreements/installments with due dates, progress, paid-off celebration.
- [ ] **Futuro:** dreams with projected dates and "what-if" sliders (contribution, months), all computed by the domain layer.
- [ ] Notifications: weekly payday reminder via web push (PWA, opt-in, iOS 16.4+ when installed) and email fallback; user chooses day/time and timezone.
- [ ] Every screen: loading skeleton, empty state with a clear first action, error state with retry, success feedback.

## Acceptance
- FEATURE-INVENTORY: every legacy feature marked "works" again in v2 (or consciously replaced, with reason).
- e2e: full weekly loop (payday → cascade → check-in → home updates) green on iPhone, Android, desktop.
