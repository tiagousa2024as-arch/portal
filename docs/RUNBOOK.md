# Manual de operação

**Login do fundador não entra:** confira `PORTAL_USER` e `PORTAL_PASSWORD` na Vercel e faça Redeploy. Muitas tentativas bloqueiam por 10 minutos.

**Cliente esqueceu a senha:** ainda não há recuperação por e-mail. Apague a conta a pedido (SQL `delete from app_users where email = '...'` e a linha `u:<id>` em `portal_state`) ou troque o hash criando a conta de novo.

**Backup:** `npm run backup` com o `.env.local` de produção. Guarde o arquivo de `backups/` fora do repositório.

**Lastro fora do ar (Anthropic):** o portal continua funcionando; só o assistente mostra erro.

**Fechar cadastro de clientes:** `SIGNUP_ENABLED=false` na Vercel + Redeploy. Quem já tem conta continua entrando.

**Trocar segredos:** troque na Vercel e faça Redeploy. Trocar `SESSION_SECRET` (ou `SUPABASE_JWT_SECRET`, se ele for a base) desloga todo mundo.
