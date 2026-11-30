# REPO FACTS — verified against github.com/tiagousa2024as-arch/portal (last commit 2026-10-02)

Trust these over generic assumptions in the other briefs. Re-verify if the code moved on.

## Stack & baseline
- Next.js 15 (App Router), React 19, TypeScript 5, Supabase JS v2, `@anthropic-ai/sdk` (pinned to `latest` — pin an exact version), `web-push`. Deploy: Vercel (`vercel.json` has crons).
- Baseline at audit time: `npm test` = 70 passing tests, `tsc --noEmit` clean, `next build` succeeds.
- **Tests use the Node built-in runner** (`node --experimental-strip-types --test <files>`). Keep `node:test` as the runner; do NOT migrate to Vitest. Make `npm test` pick up all `**/*.test.ts` by glob instead of a hand-written list. Playwright only for e2e.
- Missing scripts: `lint` (add ESLint with `next/core-web-vitals` + `@typescript-eslint`), `typecheck` (`tsc --noEmit`).

## Legacy app (what "Tiago's portal" is today)
- `public/portal.js` (~2,600 lines, vanilla JS, no React): renders tabs with `innerHTML` into `#nav` / `#root`, event delegation via `data-*`, `commit()` renders + saves. `app/page.tsx` just mounts it.
- State = one object `S` (see `DEFAULT` at the top of portal.js) saved as a single JSON row in `portal_state` (id `"tiago"`) through `PUT /api/state` with debounce; cached in `localStorage['portal-tiago']`; local fallback file `data/portal-state.json` when Supabase env is missing (`lib/state-store.ts`).
- Money logic lives inside portal.js: `semana()`, `waterfall()`, `fase()`, ARCA rule (25% per letter, contribution to the most underweight, rebalance only if outside 15–35% for ~6 months), rent Saturday = last Saturday before day 5. These are the functions phase 02 extracts — golden tests must compare against them.
- Auth: single password (`PORTAL_PASSWORD`) + HMAC cookie (`lib/session.ts`, `middleware.ts`). All tables have RLS ON with **no policies** (server-only via service role). There is no `user_id` anywhere yet.
- Tables (`supabase/schema.sql`): `portal_state`, `agent_memory`, `briefings`, `push_subscriptions`, `push_envios`, `ai_logs` (+ more further down the file). Phase 05 adds `user_id` + per-user policies to each, and backfills Tiago's id.

## Already built — extend, don't rebuild
- Lastro agent: `lib/agent/*` (persona.md, sistema, ferramentas, limite, rodar, avaliar + tests), eval script `npm run eval`, cases in `tests/agent-cases.md`. Memory with user confirmation: `lib/memoria/*`, `app/api/memoria/*`. Phase 07 = make these per-user and add quotas/guardrails, keeping current behavior and tests.
- Insights engine `lib/insights/*`, Saturday/month briefings `lib/briefing/*` + cron, push reminders `lib/avisos/*` + `app/api/push`, quotes via brapi (`lib/brapi.ts`, `lib/bolsa.ts`), voice check-in, image upload, `public/sabedoria.json` (weekly wisdom), service worker `public/sw.js`, manifest, `public/motion.js`.
- Design: `DESIGN.md`, tokens in `public/portal.css`, brand green `#1F4D3A`, CSS aliases (`--green --mint --amber --blue --plum --paper --card --ink --muted --line --red`) still used in markup, living style guide at `/design`. Phase 03 evolves these tokens and the `/design` page; it does not start a second design system.
- `.cursor/rules/portal.mdc` describes a single-user product and says the financial rules must not change "sem o Tiago pedir". Tiago has now asked for v2: update that rule file in phase 01 so his rules become **his preset**, still untouchable for his account.

## Privacy issue found (fix in phase 01, first task)
- The repo is **public** and `DEFAULT` in portal.js contains Tiago's personal data (debt agreements with creditor names and amounts, consórcio value, age, targets, business names). Move every personal value out of source code: `DEFAULT` becomes a generic empty state; Tiago's values live only in his stored state / a gitignored seed file. Add a test that fails if creditor names or his amounts appear in `public/` or `lib/`. (Making the GitHub repo private and scrubbing history is the founder's decision — list it under "Founder decisions pending".)
