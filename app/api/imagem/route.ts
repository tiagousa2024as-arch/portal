import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { supabaseConfigured } from "@/lib/state-store";
import { readLocalPhoto } from "@/lib/sonhos-store";
import { podeLer } from "@/lib/fotos";
import { donoDaRequisicao } from "@/lib/perfil";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";


function jpeg(bytes: Uint8Array) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new NextResponse(new Blob([copy], { type: "image/jpeg" }), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, no-cache",
    },
  });
}

export async function GET(req: Request) {
  const dono = donoDaRequisicao(req);
  if (!dono) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const nome = new URL(req.url).searchParams.get("path") || "";
  if (!podeLer(dono, nome)) return NextResponse.json({ error: "não encontrado" }, { status: 404 });

  if (!supabaseConfigured()) {
    const local = await readLocalPhoto(nome);
    if (!local) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    return jpeg(local);
  }

  try {
    const { data, error } = await db().storage.from("sonhos").download(nome);
    if (error || !data) return NextResponse.json({ error: "não encontrado" }, { status: 404 });
    return jpeg(new Uint8Array(await data.arrayBuffer()));
  } catch {
    return NextResponse.json({ error: "não encontrado" }, { status: 404 });
  }
}
