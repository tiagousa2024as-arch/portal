// Lista de espera direto no Postgres. A tabela também é criada pelas migrações; aqui garante na primeira vez.
import { pg, postgresConfigurado } from "./pg.ts";

export { postgresConfigurado };
let pronta = false;

export async function inscrever(email: string, origem: string): Promise<void> {
  const db = pg();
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
