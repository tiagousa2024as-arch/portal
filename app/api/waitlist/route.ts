import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { db } from "@/lib/supabase";
import { supabaseConfigured } from "@/lib/state-store";
import { inscrever, postgresConfigurado } from "@/lib/waitlist-db";

export const runtime = "nodejs";

const Corpo = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  origem: z.string().trim().max(40).regex(/^[a-z0-9-]*$/).optional().default("landing"),
  empresa: z.string().max(200).optional().default(""), // honeypot: gente de verdade deixa vazio
});

// Limite simples por IP (melhor esforço; em serverless cada instância conta a sua parte).
const tentativas = new Map<string, number[]>();
function limitado(ip: string): boolean {
  const agora = Date.now();
  const lista = (tentativas.get(ip) || []).filter((t) => agora - t < 10 * 60_000);
  lista.push(agora);
  tentativas.set(ip, lista);
  return lista.length > 5;
}

type Inscrito = { email: string; origem: string; criado_em: string };

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (limitado(ip)) return NextResponse.json({ erro: "muitas tentativas" }, { status: 429 });

  const parsed = Corpo.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ erro: "email" }, { status: 400 });
  const { email, origem, empresa } = parsed.data;
  if (empresa) return NextResponse.json({ ok: true }); // robô: responde ok e não grava

  try {
    if (postgresConfigurado()) {
      await inscrever(email, origem);
    } else if (supabaseConfigured()) {
      const { error } = await db().from("waitlist").upsert({ email, origem }, { onConflict: "email", ignoreDuplicates: true });
      if (error) throw error;
    } else {
      const file = path.join(process.cwd(), "data", "waitlist.json");
      await fs.mkdir(path.dirname(file), { recursive: true });
      const lista: Inscrito[] = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
      if (!lista.some((l) => l.email === email)) lista.push({ email, origem, criado_em: new Date().toISOString() });
      await fs.writeFile(file, JSON.stringify(lista, null, 2));
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ erro: "falha ao salvar" }, { status: 500 });
  }
}
