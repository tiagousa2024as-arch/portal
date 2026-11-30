import { NextResponse } from "next/server";
import { donoDaRequisicao, perfilDe } from "@/lib/perfil";
import { apagarConta } from "@/lib/contas";
import { COOKIE } from "@/lib/session";

export const runtime = "nodejs";

// Apaga a conta do cliente e todos os dados dela. Exige digitar "APAGAR" no formulário.
export async function POST(req: Request) {
  const dono = donoDaRequisicao(req);
  if (!dono) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (perfilDe(dono).fundador) return NextResponse.json({ error: "A conta do fundador não é apagada por aqui." }, { status: 400 });
  const form = await req.formData().catch(() => null);
  if (String(form?.get("confirmar") ?? "").trim().toUpperCase() !== "APAGAR") {
    return NextResponse.json({ error: "Digite APAGAR para confirmar." }, { status: 400 });
  }
  await apagarConta(dono.slice(2));
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
