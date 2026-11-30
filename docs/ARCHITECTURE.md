# Arquitetura — Primeira Geração

## Estado atual (v1, auditado na fase 01 do loop v2)

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript strict · Supabase (service role, só servidor) · Anthropic SDK (Lastro) · brapi.dev (cotações B3) · web-push · Vercel (crons em `vercel.json`).

**Front-end legado:** `public/portal.js` (~2.600 linhas, JS puro). `app/page.tsx` só monta o script. Desenha as abas com `innerHTML` em `#nav`/`#root`; eventos por delegação (`data-act`, `data-tab`, `data-go`, `data-ac`…); `commit()` desenha e salva; `render()` só desenha.

**Estado:** um objeto `S` (forma em `DEFAULT`, no topo do `portal.js`; `mergeState()` completa estados antigos). Salvo inteiro como um JSON em `portal_state` (id `"tiago"`) por `PUT /api/state` com debounce, com cache em `localStorage['portal-tiago']`. Sem Supabase no ambiente, vai para `data/portal-state.json` (`lib/state-store.ts`). `GET /api/state` completa o `dia` dos acordos antigos a partir de `ACORDOS_DIAS` (`lib/acordos.ts`).

**Regras de dinheiro (hoje):**
- No `portal.js`: `cycleOf()` (sábado do aluguel = último sábado antes do dia 5), `metas()`, `waterfall()`, `semana()`, `acordosNo()`, `fase()`, `streaks()`, `marcos()`, `arcaAlloc()`, `fv()/nper()`.
- Em TypeScript, já testado: `lib/insights/plano.ts` (porta do ciclo/cascata usada pelo servidor), `lib/insights/engine.ts` (insights), `lib/avisos/decidir.ts` (avisos), `lib/briefing/montar.ts`, `lib/bolsa.ts`.
- Há duas implementações da cascata (JS e TS). A fase 02 unifica em `lib/domain/` e passa a ser a única.

**Autenticação:** senha única (`PORTAL_PASSWORD`) + cookie HMAC (`lib/session.ts`); `middleware.ts` protege tudo, menos `/login`, `/api/login`, arquivos públicos do app e crons (Bearer `CRON_SECRET`).

**Banco (`supabase/schema.sql`):** `portal_state`, `agent_memory`, `briefings`, `push_subscriptions`, `push_envios`, `ai_logs` e outras no fim do arquivo. Todas com RLS ligado e **sem políticas** (só o servidor acessa). Nenhuma tem `user_id`.

**APIs (`app/api/*`):** `state`, `ai` (Lastro, streaming), `comando` (comando de voz/texto com proposta e confirmação), `memoria` (+ `extrair`, memória só grava após confirmação), `insights`, `briefing`, `bolsa`, `quotes`, `push`, `cron/sabado`, `cron/avisos`, `checkin-voz`, `imagem`, `upload` (fotos dos sonhos), `uso` (contagem do Lastro), `login`, `logout`.

**Lastro:** `lib/agent/*` (persona, sistema, ferramentas que leem números do código, limite diário, avaliação) + `npm run eval` + `tests/agent-cases.md`.

**Design:** `DESIGN.md`, tokens em `public/portal.css` (verde da marca `#1F4D3A`), guia vivo em `/design`, `public/motion.js`, PWA (`manifest.webmanifest`, `sw.js`).

## Estado-alvo (v2)
- **Produto multiusuário** com o mesmo código: Supabase Auth, `user_id` + RLS por usuário em todas as tabelas, o estado do Tiago migrado para a conta dele.
- **`lib/domain/`** como única fonte dos números (dinheiro em centavos inteiros, cascata configurável, presets — o do Tiago é "Brasileiro nos EUA, pagamento semanal").
- **Landing pública interativa** em `/` (simulador da cascata) e o app em `/app`.
- **Design system v2** evoluindo os tokens atuais, mobile/iPhone primeiro.
- Lastro por usuário com cotas; planos Free/Pro com Stripe atrás de `BILLING_ENABLED`.
- Migração em passos pequenos: o `portal.js` passa a chamar o domínio por um adaptador e vai sendo substituído tela a tela.
