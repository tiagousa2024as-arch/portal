// Conexão direta com o Postgres do Supabase (variáveis POSTGRES_* da integração da Vercel). Só servidor.
import postgres from "postgres";

let sql: ReturnType<typeof postgres> | null = null;

export function postgresConfigurado(): boolean {
  return Boolean(process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL);
}

export function pg() {
  if (sql) return sql;
  // Prefere o pooler (POSTGRES_URL): funciona em IPv4, como nas funções e no build da Vercel.
  const pool = process.env.POSTGRES_URL;
  const url = pool || process.env.POSTGRES_URL_NON_POOLING;
  if (!url) throw new Error("POSTGRES_URL ausente");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url) && process.env.PG_SSL !== "require";
  sql = postgres(url.split("?")[0], { ssl: local ? false : "require", max: 2, idle_timeout: 20, connect_timeout: 15, prepare: !pool });
  return sql;
}
