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
