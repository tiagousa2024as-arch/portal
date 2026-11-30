# Publicação — Primeira Geração

## Onde roda
- **Vercel**, projeto `portal`, domínio `www.primeirageracao.com`. Cada push no `main` publica em produção; branches viram preview.
- **Supabase** (Postgres + Storage), ligado à Vercel pela integração (variáveis `SUPABASE_*` e `POSTGRES_*`).

## Variáveis de ambiente (Vercel → portal → Settings → Environment Variables)
| Variável | Obrigatória | Para quê |
|---|---|---|
| `PORTAL_USER` | sim | usuário do fundador (hoje: `tiagowaraha`) |
| `PORTAL_PASSWORD` | sim | senha do fundador (tipo Secret) |
| `SESSION_SECRET` | não | assina o cookie; sem ela, deriva de `SUPABASE_JWT_SECRET` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET` | sim | banco (vêm da integração) |
| `POSTGRES_URL` / `POSTGRES_URL_NON_POOLING` | sim | contas de clientes, lista de espera e migrações (vêm da integração) |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `AI_DAILY_LIMIT` | sim | Lastro (só fundador) |
| `CRON_SECRET`, `VAPID_*`, `AVISOS_TZ` | sim | cron do sábado e avisos no celular |
| `BRAPI_API_KEY` | não | cotações da B3 |
| `ACORDOS_DIAS` | temporária | dia dos acordos antigos do fundador |
| `SITE_URL` | sim | SEO e imagem de compartilhamento |
| `SIGNUP_ENABLED` | não | `false` fecha o cadastro de clientes |

## Banco: migrações automáticas
- `npm run build` roda `scripts/migrate.ts` antes do `next build`. Em produção (`VERCEL_ENV=production`) ele aplica `supabase/migrations/*.sql` em ordem, uma vez cada (tabela `pg_migrations`).
- Se uma migração falhar, o build falha e **o site anterior continua no ar**. Corrija e faça push de novo.
- Migrações só criam coisas novas ou completam dados; nunca apagam.

## Voltar atrás
- Vercel → Deployments → escolha o anterior → **Promote to Production** (instantâneo).
- Código: `git revert` do commit e push. Tags úteis: `pg-v2-baseline` (antes da v2).
