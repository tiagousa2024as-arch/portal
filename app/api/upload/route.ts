import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { supabaseConfigured } from "@/lib/state-store";
import { writeLocalPhoto } from "@/lib/sonhos-store";
import { caminhoFoto } from "@/lib/fotos";
import { donoDaRequisicao } from "@/lib/perfil";
import { estourou } from "@/lib/limite";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function enviarBucket(nome: string, bytes: Uint8Array) {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  const blob = new Blob([buf], { type: "image/jpeg" });
  const storage = db().storage.from("sonhos");
  let up = await storage.upload(nome, blob, { contentType: "image/jpeg", upsert: true });
  if (up.error && /bucket/i.test(up.error.message)) {
    await db().storage.createBucket("sonhos", { public: false });
    up = await storage.upload(nome, blob, { contentType: "image/jpeg", upsert: true });
  }
  return up.error ? up.error.message : null;
}

export async function POST(req: Request) {
  const dono = donoDaRequisicao(req);
  if (!dono) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (estourou("upload:" + dono, 30, 24 * 3600_000)) {
    return NextResponse.json({ error: "Limite de fotos por hoje. Tente amanhã." }, { status: 429 });
  }
  const form = await req.formData().catch(() => null);
  const arquivo = form?.get("file");
  const id = String(form?.get("id") ?? "");
  const nome = caminhoFoto(dono, id);
  if (!nome || !(arquivo instanceof File)) {
    return NextResponse.json({ error: "Envie uma foto do sonho." }, { status: 400 });
  }
  if (arquivo.size > 3_000_000) {
    return NextResponse.json({ error: "A foto ficou grande demais. Tente outra." }, { status: 413 });
  }
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  if (bytes.length < 3 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return NextResponse.json({ error: "A foto precisa ser uma imagem JPEG." }, { status: 400 });
  }

  if (!supabaseConfigured()) {
    if (dono !== "tiago") return NextResponse.json({ error: "Fotos precisam do armazenamento do Supabase." }, { status: 503 });
    try {
      await writeLocalPhoto(nome, bytes);
      return NextResponse.json({ path: nome, storage: "file" });
    } catch {
      return NextResponse.json({ error: "Não consegui guardar a foto neste computador." }, { status: 500 });
    }
  }

  try {
    const erro = await enviarBucket(nome, bytes);
    if (erro) return NextResponse.json({ error: "Não consegui guardar a foto. Confira o bucket sonhos no Supabase." }, { status: 500 });
    return NextResponse.json({ path: nome, storage: "supabase" });
  } catch {
    return NextResponse.json({ error: "Não consegui guardar a foto agora." }, { status: 500 });
  }
}
