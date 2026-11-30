import { NextResponse } from "next/server";
import { z } from "zod";
import { COOKIE, cookieOptions, createToken } from "@/lib/session";
import { criarConta } from "@/lib/contas";
import { postgresConfigurado } from "@/lib/pg";
import { estourou, ipDe } from "@/lib/limite";

export const runtime = "nodejs";

const Corpo = z.object({
  nome: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().max(254).email(),
  senha: z.string().min(8).max(200),
  empresa: z.string().max(200).optional().default(""),
  aceite: z.literal("on"),
});

export async function POST(req: Request) {
  const volta = (c: string) => NextResponse.redirect(new URL("/cadastro?erro=" + c, req.url), 303);
  if (process.env.SIGNUP_ENABLED === "false") return volta("fechado");
  if (!postgresConfigurado()) return volta("indisponivel");
  if (estourou("cadastro:" + ipDe(req), 5, 60 * 60_000)) return volta("limite");

  const form = await req.formData();
  const parsed = Corpo.safeParse(Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)])));
  if (!parsed.success) {
    const campo = String(parsed.error.issues[0]?.path[0] || "dados");
    return volta(campo);
  }
  if (parsed.data.empresa) return NextResponse.redirect(new URL("/", req.url), 303); // robô

  const conta = await criarConta(parsed.data.email, parsed.data.senha, parsed.data.nome).catch(() => null);
  if (conta === null) return volta("falha");
  if (conta === "existe") return volta("existe");

  const res = NextResponse.redirect(new URL("/app", req.url), 303);
  res.cookies.set(COOKIE, await createToken("u:" + conta.id), cookieOptions);
  return res;
}
