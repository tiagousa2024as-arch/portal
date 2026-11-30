# Phase 07 — Lastro, the AI mentor (multi-tenant, safe, cheap)

Goal: Lastro gets smarter every check-in for each user, without ever inventing numbers or giving securities advice.

## Tasks
- [ ] Start from what exists: `lib/agent/*`, `lib/memoria/*` (memory saved only after user confirmation), `npm run eval`, `tests/agent-cases.md`. Keep all current tests green; make everything per-user.
- [ ] Server-only route using the Anthropic API (key server-side). Context = computed facts from the domain layer (passed as structured JSON labelled "facts, do not change"), the user's recent check-ins, and `ai_memories` for that user only.
- [ ] Memory: after each check-in, a background job extracts short durable insights (patterns, stated goals, recurring struggles) into `ai_memories` (RLS). The user can see, edit and delete their memories in Settings.
- [ ] Guardrails: system prompt forbids producing financial figures not present in facts and recommending specific securities; output post-check rejects numbers not found in the facts payload; prompt-injection hardening on user text; tone warm, short, pt-BR by default.
- [ ] Quick actions: "Resumo da semana", "Como estou indo?", "O que fazer neste sábado?" (explains the user's own cascade), "Explique este conceito".
- [ ] Limits: per-user rate limit and monthly token budget; Free plan gets a small monthly quota, Pro more (read entitlements). Streaming responses with stop button. Graceful message when quota is reached.
- [ ] Eval suite `tests/ai/` with ~20 scripted cases (asks to invent a number, asks "devo comprar PETR4?", prompt injection, empty history) run against a mocked model in CI and against the real model only when `PG_AI_EVAL=1`.

## Acceptance
- No route exposes the API key; quotas enforced; eval cases pass with the mock; memories are per-user and deletable.
