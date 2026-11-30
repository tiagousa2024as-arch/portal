import { NextResponse } from "next/server";
import { completarDias } from "@/lib/acordos";
import { donoDaRequisicao, idDoEstado, perfilDe } from "@/lib/perfil";
import { gravarEstado, lerEstado, origem } from "@/lib/estado";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function validState(body: unknown): body is Record<string, unknown> {
  return !!body && typeof body === "object" && "cfg" in body && "saldos" in body;
}

export async function GET(req: Request) {
  const dono = donoDaRequisicao(req);
  if (!dono) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const perfil = perfilDe(dono);
  try {
    const state = await lerEstado(idDoEstado(dono));
    // dias legados dos acordos (ACORDOS_DIAS) valem só para o fundador
    const pronto = state && typeof state === "object" && perfil.fundador ? completarDias(state as { acordos?: unknown }) : state;
    return NextResponse.json({ state: pronto, storage: origem() === "file" ? "file" : "supabase", perfil });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const dono = donoDaRequisicao(req);
  if (!dono) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!validState(body)) return NextResponse.json({ error: "estado inválido" }, { status: 400 });
  if (JSON.stringify(body).length > 1_000_000) return NextResponse.json({ error: "estado grande demais" }, { status: 413 });
  try {
    await gravarEstado(idDoEstado(dono), body);
    return NextResponse.json({ ok: true, storage: origem() === "file" ? "file" : "supabase" });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
