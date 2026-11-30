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
