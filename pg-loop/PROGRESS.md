# PROGRESS — Primeira Geração v2

## 2026-11-29 · Fase 01 — auditoria e rede de segurança · COMPLETA
Feito:
- Dados pessoais fora do código: `DEFAULT` do `portal.js` virou um estado vazio genérico; credores e valores reais saíram dos testes (viraram "Credor Alfa/Beta/Gama"); a linha de acordos do Sábado agora é montada a partir dos acordos salvos; `tests/privacidade.test.ts` barra a volta (só guarda hashes).
- Acordos ganharam o campo `dia` (editável em Ajustes). Insights e avisos leem `dia`; contas antigas recebem o dia pela variável `ACORDOS_DIAS` no `GET /api/state` (`lib/acordos.ts`).
- `fase()`: meta do apartamento em zero não conta mais como "Liberdade" (só afeta contas novas).
- Scripts: `lint` (ESLint 9 + next), `typecheck`, `test` (node:test com glob, 74 testes), `backup`. SDK da Anthropic fixado em 0.131.0. CI no GitHub Actions.
- `docs/ARCHITECTURE.md`, `docs/FEATURE-INVENTORY.md`, `.cursor/rules/portal.mdc` atualizado para v2.

Decisões:
- Mantido `node:test` (já havia 70 testes; trocar de executor não agrega).
- Nomes de credores não podem ficar no fonte, nem como mapa de dias: por isso o campo `dia` + variável de ambiente temporária.

## Env needed
- `ACORDOS_DIAS` (temporária): na Vercel, preencher com os seus acordos no formato `nome:dia,nome:dia` (os mesmos dias que o código antigo usava). Depois do primeiro carregamento salvo, pode apagar.

## Founder decisions pending
- Deixar o repositório `portal` privado no GitHub (os dados antigos continuam no histórico do git).
- Rodar `npm run backup` antes de publicar a v2.

## 2026-11-29 · Fase 02 — núcleo de domínio · COMPLETA
Feito:
- `lib/domain/`: `money.ts` (centavos inteiros, divisão por maior resto, conversão que guarda taxa e data, formatação por moeda), `calendario.ts` (sábado do aluguel com dia configurável, ciclo do mês), `cascata.ts` (motor genérico: passos em ordem + transbordo, plano incremental, explicação), `presets/brasileiro-eua-semanal.ts` (o plano do Tiago como preset), `alocacao.ts` (pesos-alvo, banda 15–35%), `progresso.ts` (fases e sequência).
- Testes de paridade (`tests/golden/`): carregam `cycleOf/semana/fase/streaks/arcaAlloc` direto do `portal.js` e comparam com o domínio em milhares de casos aleatórios — iguais até 1 centavo; a soma de cada sábado é exatamente o que chegou.
- `lib/insights/plano.ts` não tem mais cópia da cascata: delega ao domínio.
- `portal.js` → `semana()` usa o domínio pela ponte `window.PGDomain` (`app/domain-bridge.tsx`); `semanaV1()` fica como reserva. Conferido no Chrome headless, 390×844: ponte carregada, valores certos, sem erros.

Pendências conhecidas (fases seguintes):
- O rótulo "Lance CB650R" ainda está nas telas e no Lastro — vira nome configurável da meta no preset (fase 05).
- `metas()` antigo segue no `portal.js` para o sábado do aluguel e como reserva; sai quando as telas migrarem (fase 06).

## 2026-11-29 · Fase 03 — design e celular · COMPLETA (escopo ajustado)
A base visual já era boa: tokens claro/escuro, barra inferior no celular, área segura do iPhone, toques de 44 px, guia `/design`. Esta fase fez o acabamento em vez de um design system novo:
- Fontes hospedadas no próprio app (`@fontsource`): sem Google Fonts, mais rápido, funciona offline, sem rastreio.
- iPhone: `apple-touch-icon.png` 180 px opaco, ícone maskable, manifest completo (id, escopo, idioma, descrição), cor da barra por tema claro/escuro, campos com 16 px no iOS (sem zoom ao focar), `100dvh`.
- Acessibilidade (axe, WCAG 2.2 AA, 9 abas × claro/escuro, 390×844): estava com contraste baixo nas linhas zeradas do Sábado, campos sem rótulo e tabelas roláveis sem foco → **0 violações graves/críticas** e sem rolagem horizontal.

Pendências: o guia `/design` ainda não mostra todos os componentes; "Olá, Tiago" e rótulos pessoais viram dados do usuário na fase 05.

## 2026-11-29 · Fase 04 — primeira página interativa · COMPLETA
- O app saiu de `/` e foi para `/app`. `/` virou a landing pública. Quem já tem sessão (ex.: o app instalado no iPhone) é levado direto para `/app`. O login, o manifest (`start_url`), o service worker e os avisos no celular apontam para `/app`.
- Simulador da cascata sem login (`app/simulador.tsx` + `lib/domain/simulador.ts`, testado): valor da semana em US$ ou R$, caixas que liga e desliga com valores editáveis, barras animadas (desligadas com movimento reduzido) e prazo de cada meta calculado pelo domínio.
- Seções: como funciona, para quem é, disciplina, planos (Grátis / Pro "preço de lançamento", sem checkout quebrado), perguntas frequentes, lista de espera, rodapé com aviso de "não é recomendação de investimento".
- Lista de espera: `POST /api/waitlist` (Zod, honeypot, limite por IP), grava na tabela `waitlist` (adicionada ao `supabase/schema.sql`) ou em `data/waitlist.json` sem Supabase.
- SEO: metadata, `robots.txt`, `sitemap.xml`, imagem de compartilhamento gerada, `SITE_URL`. Termos e Privacidade como **rascunho para revisão jurídica**.
- Eventos sem dado pessoal (`lib/track.ts`): landing_view, simulator_used, waitlist_joined.
- Verificado no Chrome headless: iPhone (claro/escuro), Android e desktop sem rolagem horizontal e com **0 violações AA graves**; simulador, troca de moeda, desligar caixa, lista de espera (sucesso, e-mail inválido → 400, robô → ignorado), redirecionamentos de login. Landing com 110 kB no primeiro carregamento.

Pendências: botão "Ver demonstração" (modo demo do app) fica para quando existir o modo demo; preço do Pro a definir.

## Env needed (acumulado)
- `ACORDOS_DIAS` (temporária), `SITE_URL`.
- Rodar o SQL novo da tabela `waitlist` no Supabase (final do `supabase/schema.sql`).

## Próximas fases — precisam de você
- 05 (contas e multiusuário): precisa de um projeto Supabase de teste com Auth ligado, para provar as regras de segurança (RLS) antes de mexer nos seus dados reais.
- 07 (Lastro por usuário): chave da Anthropic num ambiente de teste.
- 08 (cobrança): chaves de teste da Stripe e a decisão do preço.

## 2026-11-29 · Fases 05–10 · em produção (escopo ajustado ao que dava para fazer sem o painel do Supabase e sem Stripe)
- **05 Contas:** e-mail + senha (scrypt) na tabela `app_users`, criada por migração automática no build. Sessão leva o dono (`tiago` ou `u:<id>`); o middleware define o cabeçalho de dono e ignora o que vem de fora. Estado por dono em `portal_state`. Primeira configuração para clientes, nome/meta/banco configuráveis, exportar e apagar conta. Login do fundador igual ao de antes.
  - Decisão: auth própria em vez de Supabase Auth, porque o Auth exige configurar URLs no painel do Supabase (sem acesso). Migrar para Supabase Auth depois é possível.
- **06 Produto:** telas adaptadas por perfil (rótulos do cliente, sem tickers, sem dados do fundador).
- **07 Lastro:** fica só para o fundador (custo da IA). Por usuário com cota: pendente, junto com o Pro.
- **08 Planos:** coluna `plano` nas contas; Stripe **não implementado** (sem chaves). Recursos Pro = hoje só fundador.
- **09 Segurança/qualidade:** CSP/HSTS/X-Frame/Permissions, limite de tentativas no login e no cadastro, 103 testes, e2e com Postgres local (22 verificações), axe sem violações graves.
- **10 Release:** `docs/DEPLOY.md`, `docs/RUNBOOK.md`, `CHANGELOG.md`.

Pendente: recuperação de senha por e-mail (precisa de serviço de e-mail), Stripe, Lastro por cliente, avisos por cliente, CSP com nonce.
