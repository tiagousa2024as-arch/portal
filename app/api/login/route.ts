import { NextResponse } from "next/server";
import { COOKIE, cookieOptions, createToken } from "@/lib/session";
import { credenciaisValidas } from "@/lib/credenciais";
import { entrar } from "@/lib/contas";
import { postgresConfigurado } from "@/lib/pg";
import { estourou, ipDe } from "@/lib/limite";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const form = await req.formData();
  const usuario = String(form.get("usuario") ?? "").slice(0, 200).trim();
  const senha = String(form.get("senha") ?? "").slice(0, 500);
  const erro = (c: string) => NextResponse.redirect(new URL("/login?erro=" + c, req.url), 303);

  // Pequeno atraso e limite de tentativas para dificultar tentativa e erro.
  await new Promise((r) => setTimeout(r, 400));
  if (estourou("login:" + ipDe(req), 10, 10 * 60_000) || estourou("login-user:" + usuario.toLowerCase(), 8, 10 * 60_000)) {
    return erro("limite");
  }

  let dono: string | null = null;
  if (usuario.includes("@")) {
    if (postgresConfigurado()) {
      const conta = await entrar(usuario, senha).catch(() => null);
      if (conta) dono = "u:" + conta.id;
    }
  } else if (credenciaisValidas(usuario, senha)) {
    dono = "tiago";
  }
  if (!dono) return erro("1");

  const res = NextResponse.redirect(new URL("/app", req.url), 303);
  res.cookies.set(COOKIE, await createToken(dono), cookieOptions);
  return res;
}
