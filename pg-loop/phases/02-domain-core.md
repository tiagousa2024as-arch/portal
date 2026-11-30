# Phase 02 — Domain core: "the code calculates"

Goal: extract all money logic from the legacy UI into a pure, typed, tested domain layer that is no longer hard-coded to Tiago.

## Tasks
- [ ] `lib/domain/money.ts`: `Money { amountMinor: bigint|number(int), currency: 'BRL'|'USD'|'EUR' }`, add/sub/allocate (largest-remainder, no lost cents), format via `Intl`. FX: `convert(money, rate, at)` returning value + rate metadata.
- [ ] `lib/domain/cascade.ts`: a configurable engine. Input: paycheck (Money, date), ordered steps (type: fixed bill | debt installment | goal-with-target | reserve-with-target | percent-split | investment-allocation), current balances, calendar rules (e.g. "rent Saturday = last pay date before day 5"). Output: an explainable plan — each step with amount, reason, remaining. Pure function.
- [ ] Re-express Tiago's current cascade (rent Saturday, consórcio + agreements, Lance CB650R, Reserva, ARCA, bonus 5th Saturday) as a **preset config** (`presets/brasileiro-eua-semanal.ts`). Golden tests: extract `semana()`, `waterfall()` and `fase()` from `public/portal.js` into a test fixture and, for a set of real past check-ins, the new engine produces exactly what the legacy code produced.
- [ ] `lib/domain/allocation.ts` (ARCA-style target weights → which class gets the next money, rebalancing by contribution), `dreams.ts` (projected date from average real contribution, with "not enough data" state), `streaks.ts` & `milestones.ts` (behavior-based), `phases.ts` (Construção / Crescimento / Liberdade).
- [ ] Wire the legacy UI to call the domain layer through a thin adapter (same screens, same results). Remove duplicated math from `portal.js`.
- [ ] ≥ 95% line coverage on `lib/domain/**` (`node --test --experimental-test-coverage`). Property tests for allocation (sum in = sum out, never negative).

## Acceptance
- All money math lives in `lib/domain`, typed and tested; golden tests prove parity with the legacy behavior.
- Zero floats for money in domain code (add an ESLint rule or test that greps for `parseFloat`/`toFixed` in domain).
