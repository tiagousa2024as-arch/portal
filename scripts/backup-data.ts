// Exporta todos os dados do portal para backups/<data>.json (pasta fora do git).
// Uso: npm run backup   (lê SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY do ambiente ou do .env.local)
import { createClient } from "@supabase/supabase-js";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function carregarEnvLocal() {
  if (!existsSync(".env.local")) return;
  for (const linha of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TABELAS = ["portal_state", "agent_memory", "briefings", "push_subscriptions", "push_envios", "ai_logs"];

async function main() {
  carregarEnvLocal();
  const quando = new Date().toISOString().replace(/[:.]/g, "-");
  mkdirSync("backups", { recursive: true });
  const saida: Record<string, unknown> = { criado_em: new Date().toISOString() };

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    for (const t of TABELAS) {
      const { data, error } = await db.from(t).select("*");
      saida[t] = error ? { erro: error.message } : data;
      console.log(t + ": " + (error ? "erro — " + error.message : (data?.length ?? 0) + " linhas"));
    }
  } else {
    console.log("Sem Supabase no ambiente: copiando os arquivos locais de data/.");
    for (const f of ["portal-state.json", "agent-memory.json", "briefings.json"]) {
      const p = join("data", f);
      if (existsSync(p)) saida[f] = JSON.parse(readFileSync(p, "utf8"));
    }
  }
  const destino = join("backups", quando + ".json");
  writeFileSync(destino, JSON.stringify(saida, null, 2));
  console.log("Backup salvo em " + destino);
}

main().catch((e) => { console.error(e); process.exit(1); });
