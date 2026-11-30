// Aplica supabase/migrations/*.sql em ordem, uma vez cada (tabela pg_migrations).
// Roda antes do build na Vercel (produção). Se falhar, o build falha e o site atual continua no ar.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pg, postgresConfigurado } from "../lib/pg.ts";

async function main() {
  const ligado = process.env.VERCEL_ENV === "production" || process.env.MIGRATE === "1";
  if (!ligado || !postgresConfigurado()) {
    console.log("[migrate] pulado (sem produção ou sem POSTGRES_URL).");
    return;
  }
  const db = pg();
  await db`create table if not exists public.pg_migrations (id text primary key, aplicada_em timestamptz not null default now())`;
  await db`alter table public.pg_migrations enable row level security`;
  const feitas = new Set((await db`select id from public.pg_migrations`).map((r) => r.id as string));
  const dir = join(process.cwd(), "supabase", "migrations");
  for (const arq of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    if (feitas.has(arq)) continue;
    const sqlTexto = readFileSync(join(dir, arq), "utf8");
    await db.begin(async (tx) => {
      await tx.unsafe(sqlTexto);
      await tx`insert into public.pg_migrations (id) values (${arq})`;
    });
    console.log("[migrate] aplicada " + arq);
  }
  await db`notify pgrst, 'reload schema'`.catch(() => {});
  await db.end();
  console.log("[migrate] ok");
}

main().catch((e) => {
  console.error("[migrate] FALHOU:", e?.message || e);
  process.exit(1);
});
