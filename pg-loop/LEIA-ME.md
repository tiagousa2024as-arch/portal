# Loop do Primeira Geração v2 — como usar

Este kit faz o Cursor trabalhar sozinho no projeto, fase por fase. Em cada volta, o Cursor programa, o script roda os testes (lint, tipos, testes, build), e só passa para a próxima fase quando **tudo está verde** e o Cursor confirma que terminou. Se algo quebrar, o erro volta para o Cursor corrigir na volta seguinte.

## 0. Antes de tudo: deixe o repositório privado
O repositório `portal` no seu GitHub está **público**, e o `public/portal.js` tem dados seus (acordos com nomes dos credores e valores, consórcio, idade, metas). Vá em GitHub → portal → Settings → General → "Change visibility" → **Private**. A fase 01 tira esses dados do código, mas eles continuam no histórico antigo do git, então deixar privado é o que protege de verdade.

## 1. Instalar (uma vez)
1. **Windows:** use o **WSL** (Ubuntu) ou o Git Bash. No Mac/Linux, o terminal normal.
2. Instale o Cursor CLI: `curl https://cursor.com/install -fsS | bash`
3. Faça login: `agent login`
4. Copie a pasta `pg-loop/` para a **raiz** do projeto `portal` (onde fica o `package.json`). Use a versão mais recente do código, a do seu computador. A do GitHub é de 2 de outubro.
5. Salve tudo no git antes: `git add -A && git commit -m "antes do loop v2"`

## 2. Rodar
```bash
bash pg-loop/loop.sh --dry-run          # só monta os prompts, não chama o Cursor (teste)
bash pg-loop/loop.sh                    # roda todas as fases, da 01 à 10
bash pg-loop/loop.sh --polish 3         # depois das fases, 3 rodadas de polimento visual
bash pg-loop/loop.sh --phase 04         # roda só a fase 04
bash pg-loop/loop.sh --from 05          # começa da fase 05
PG_E2E=1 bash pg-loop/loop.sh           # inclui os testes de ponta a ponta (Playwright)
```
Recomendo rodar **uma fase por vez** no começo (`--phase 01`, olhar o resultado, depois `--phase 02`...).

## 3. As 10 fases
| Fase | O que entrega |
|---|---|
| 01 | Mapa do código, backup dos seus dados, testes básicos (nada muda no app) |
| 02 | Toda a matemática do dinheiro isolada e testada; sua cascata vira um "modelo" que outros podem usar |
| 03 | UI nova: design system, modo claro/escuro, pronta para iPhone e Android, instala como app |
| 04 | Primeira página interativa: a pessoa digita quanto recebeu e vê a cascata encher, sem criar conta |
| 05 | Contas de usuário, cada cliente só vê os próprios dados, seus dados migrados para a sua conta |
| 06 | Produto completo: pagamento, cascata, check-in, patrimônio, dívidas, sonhos, lembretes |
| 07 | Lastro (a IA) com memória por usuário, sem inventar números e sem recomendar ações |
| 08 | Planos Free/Pro e cobrança pela Stripe — construída, mas **desligada** até você decidir |
| 09 | Segurança, performance e testes em iPhone, Android e desktop |
| 10 | Versão 2.0 pronta, com guia de deploy |

## 4. Segurança do processo
- Tudo acontece no branch `pg-v2`; o `main` não é tocado. Cada fase vira uma tag (`pg-v2-01-...`), então dá para voltar atrás.
- O script **nunca** faz push nem deploy, e desfaz qualquer mudança que o Cursor tente fazer nos arquivos `.env`.
- Se a mesma falha se repetir 3 vezes, ou se o Cursor precisar de uma decisão sua, o loop para e mostra o motivo.
- Logs ficam em `pg-loop/.logs/`. O diário do Cursor fica em `pg-loop/PROGRESS.md`; leia a seção **"Founder decisions pending"**.

## 5. O que você vai precisar fornecer
- Projeto Supabase (pode usar o atual) e as chaves em `.env.local`
- Chave da Anthropic (Lastro) e da brapi.dev (cotações)
- Chaves de **teste** da Stripe (fase 08)
- Revisão jurídica dos Termos e da Política de Privacidade antes de vender

## 6. Custo e tempo
Cada volta usa a sua cota do Cursor. Uma fase leva de 1 a 6 voltas (até 45 min cada). Para escolher o modelo: `agent --list-models` e depois `--model <nome>`.
