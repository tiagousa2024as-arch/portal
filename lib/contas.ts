// Contas de clientes: e-mail + senha (scrypt com sal). Só servidor.
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { pg } from "./pg.ts";

const scrypt = promisify(scryptCb) as (s: string, salt: Buffer, len: number, o: { N: number; r: number; p: number; maxmem: number }) => Promise<Buffer>;
const N = 16384, R = 8, P = 1, LEN = 64;

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const h = await scrypt(senha, sal, LEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${N}$${R}$${P}$${sal.toString("base64")}$${h.toString("base64")}`;
}

export async function conferirHash(senha: string, guardado: string): Promise<boolean> {
  const [alg, n, r, p, salB64, hB64] = guardado.split("$");
  if (alg !== "scrypt" || !salB64 || !hB64) return false;
  const esperado = Buffer.from(hB64, "base64");
  const h = await scrypt(senha, Buffer.from(salB64, "base64"), esperado.length, { N: +n, r: +r, p: +p, maxmem: 64 * 1024 * 1024 });
  return h.length === esperado.length && timingSafeEqual(h, esperado);
}

// Hash fixo para gastar o mesmo tempo quando o e-mail não existe (não revela quem tem conta).
const HASH_FALSO = "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$" + Buffer.alloc(64).toString("base64");

export function normalizarEmail(e: string): string {
  return e.trim().toLowerCase();
}

export type Conta = { id: string; email: string; nome: string; plano: "free" | "pro" };

export async function criarConta(email: string, senha: string, nome: string): Promise<Conta | "existe"> {
  const hash = await gerarHash(senha);
  const rows = await pg()`
    insert into public.app_users (email, senha_hash, nome) values (${normalizarEmail(email)}, ${hash}, ${nome.trim().slice(0, 80)})
    on conflict (email) do nothing
    returning id, email, nome, plano`;
  return rows.length ? (rows[0] as unknown as Conta) : "existe";
}

export async function entrar(email: string, senha: string): Promise<Conta | null> {
  const rows = await pg()`select id, email, nome, plano, senha_hash from public.app_users where email = ${normalizarEmail(email)}`;
  const linha = rows[0] as (Conta & { senha_hash: string }) | undefined;
  const ok = await conferirHash(senha, linha?.senha_hash || HASH_FALSO);
  if (!linha || !ok) return null;
  await pg()`update public.app_users set ultimo_login = now() where id = ${linha.id}`;
  return { id: linha.id, email: linha.email, nome: linha.nome, plano: linha.plano };
}

export async function buscarConta(id: string): Promise<Conta | null> {
  const rows = await pg()`select id, email, nome, plano from public.app_users where id = ${id}`;
  return (rows[0] as unknown as Conta) || null;
}

/** Apaga a conta e todos os dados dela (LGPD). */
export async function apagarConta(id: string): Promise<void> {
  await pg().begin(async (tx) => {
    await tx`delete from public.portal_state where id = ${"u:" + id}`;
    await tx`delete from public.app_users where id = ${id}`;
  });
}
