// Lista de espera direto no Postgres do Supabase (conexão POSTGRES_URL da integração da Vercel).
// Cria a tabela na primeira vez; não depende de ninguém rodar SQL à mão.
import postgres from "postgres";

let sql: ReturnType<typeof postgres> | null = null;
let pronta = false;

function conexao() {
  if (sql) return sql;
  const direta = process.env.POSTGRES_URL_NON_POOLING;
  const pool = process.env.POSTGRES_URL;
  const url = direta || pool;
  if (!url) return null;
  const limpa = url.split("?")[0];
  sql = postgres(limpa, { ssl: "require", max: 1, idle_timeout: 20, prepare: !direta ? false : true });
  return sql;
}

export function postgresConfigurado(): boolean {
  return Boolean(process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL);
}

export async function inscrever(email: string, origem: string): Promise<void> {
  const db = conexao();
  if (!db) throw new Error("sem POSTGRES_URL");
  if (!pronta) {
    await db`create table if not exists public.waitlist (
      email text primary key,
      origem text not null default 'landing',
      criado_em timestamptz not null default now()
    )`;
    await db`alter table public.waitlist enable row level security`;
    pronta = true;
  }
  await db`insert into public.waitlist (email, origem) values (${email}, ${origem}) on conflict (email) do nothing`;
}
