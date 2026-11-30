# Phase 01 — Audit & safety net (no behavior change)

Goal: understand the current codebase completely and make every future change safe and reversible.

## Tasks
- [ ] FIRST: remove Tiago's personal data from source (see "Privacy issue" in REPO-FACTS): generic `DEFAULT`, his values only in stored state or a gitignored `data/seed.local.json`, plus a test that blocks them from coming back. His live data must be unchanged.
- [ ] Update `.cursor/rules/portal.mdc` for v2 (multi-user product; Tiago's rules = his preset, unchanged for his account).
- [ ] Pin `@anthropic-ai/sdk` to an exact version.
- [ ] Map the repo: framework/version, routes, `public/portal.js` state shape (`S`), storage (Supabase tables / JSON blobs), auth (signed-cookie password), API routes (Anthropic assistant, brapi quotes), env vars. Write it to `docs/ARCHITECTURE.md` with a "Current state" and a "Target state v2" section.
- [ ] List every feature and button of the current portal in `docs/FEATURE-INVENTORY.md` (tab → feature → status works/broken). This list is the regression contract: v2 must keep all of them.
- [ ] Write `scripts/backup-data.ts` that exports all current user data (Supabase + any localStorage-shaped blob the app persists) to `backups/<timestamp>.json` (gitignored). Add `npm run backup`. Document how to run it in PROGRESS.md.
- [ ] Add/normalize scripts in package.json: `lint` (ESLint, Next config), `typecheck` (`tsc --noEmit`), `test` (keep `node --test`, but glob all `**/*.test.ts`), `build`, `test:e2e` (Playwright). Install what is missing. Make all four main gates pass on the current code (fix only what is needed to go green; no refactors yet).
- [ ] Add a first smoke test: the app builds and the login page renders.
- [ ] `.env.example` lists every variable the app reads, with a comment each. Ensure `.env*`, `backups/`, `tsconfig.tsbuildinfo`, `playwright-report/` and `test-results/` are in `.gitignore`.
- [ ] GitHub Actions `ci.yml` running lint, typecheck, test, build on PRs.

## Acceptance
- ARCHITECTURE.md and FEATURE-INVENTORY.md exist and are specific (file paths, function names).
- `lint`, `typecheck`, `test`, `build` exist and pass.
- Backup script exists and is documented. The app behaves exactly as before.
