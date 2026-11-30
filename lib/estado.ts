// Onde o estado de cada usuário mora: Supabase (REST) → Postgres direto → arquivo local (só fundador, dev).
import { db } from "./supabase.ts";
import { pg, postgresConfigurado } from "./pg.ts";
import { readLocalState, supabaseConfigured, writeLocalState } from "./state-store.ts";
import { FUNDADOR } from "./session.ts";

export type Origem = "supabase" | "postgres" | "file";

export function origem(): Origem {
  if (supabaseConfigured()) return "supabase";
  if (postgresConfigurado()) return "postgres";
  return "file";
}

export async function lerEstado(id: string): Promise<unknown | null> {
  const o = origem();
  if (o === "supabase") {
    const { data, error } = await db().from("portal_state").select("data").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data?.data ?? null;
  }
  if (o === "postgres") {
    const rows = await pg()`select data from public.portal_state where id = ${id}`;
    return rows[0]?.data ?? null;
  }
  return id === FUNDADOR ? readLocalState() : null;
}

export async function gravarEstado(id: string, data: Record<string, unknown>): Promise<void> {
  const o = origem();
  if (o === "supabase") {
    const { error } = await db().from("portal_state").upsert({ id, data, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  if (o === "postgres") {
    await pg()`insert into public.portal_state (id, data, updated_at) values (${id}, ${pg().json(data as never)}, now())
      on conflict (id) do update set data = excluded.data, updated_at = now()`;
    return;
  }
  if (id !== FUNDADOR) throw new Error("contas de clientes precisam do banco de dados");
  await writeLocalState(data);
}
