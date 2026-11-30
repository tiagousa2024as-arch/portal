// Confere usuário e senha do login. Comparação em tempo constante (não vaza tamanho nem acerto parcial).
import { createHash, timingSafeEqual } from "node:crypto";

function igual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export type Env = { PORTAL_USER?: string; PORTAL_PASSWORD?: string; [k: string]: string | undefined };

/**
 * Usuário: sem diferença de maiúsculas e espaços nas pontas.
 * Sem PORTAL_USER configurado, só a senha é conferida (transição, para ninguém ficar trancado fora).
 */
export function credenciaisValidas(usuario: string, senha: string, env: Env = process.env): boolean {
  const senhaCerta = env.PORTAL_PASSWORD ?? "";
  if (!senhaCerta) return false;
  const senhaOk = igual(senha, senhaCerta);
  const userCerto = (env.PORTAL_USER ?? "").trim().toLowerCase();
  const userOk = userCerto ? igual(usuario.trim().toLowerCase(), userCerto) : true;
  return senhaOk && userOk;
}
