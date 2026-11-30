import { NextResponse } from "next/server";
import { donoDaRequisicao, perfilDe } from "@/lib/perfil";
import { buscarConta } from "@/lib/contas";
import { postgresConfigurado } from "@/lib/pg";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const dono = donoDaRequisicao(req);
  if (!dono) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const perfil = perfilDe(dono);
  if (perfil.fundador || !postgresConfigurado()) return NextResponse.json({ perfil, conta: null });
  const conta = await buscarConta(dono.slice(2)).catch(() => null);
  return NextResponse.json({ perfil, conta: conta && { email: conta.email, nome: conta.nome, plano: conta.plano } });
}
