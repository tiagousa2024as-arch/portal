import { NextResponse } from "next/server";
import { COOKIE, cookieOptions, createToken } from "@/lib/session";
import { credenciaisValidas } from "@/lib/credenciais";

export async function POST(req: Request) {
  const form = await req.formData();
  const usuario = String(form.get("usuario") ?? "").slice(0, 200);
  const senha = String(form.get("senha") ?? "").slice(0, 500);
  // Pequeno atraso para dificultar tentativa e erro.
  await new Promise((r) => setTimeout(r, 400));
  if (!credenciaisValidas(usuario, senha)) {
    return NextResponse.redirect(new URL("/login?erro=1", req.url), 303);
  }
  const res = NextResponse.redirect(new URL("/app", req.url), 303);
  res.cookies.set(COOKIE, await createToken(), cookieOptions);
  return res;
}
