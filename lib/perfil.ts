// Quem está usando e o que cada um pode acessar.
import { FUNDADOR } from "./session.ts";

export const CABECALHO_DONO = "x-pg-dono";

export type Perfil = { id: string; fundador: boolean };

export function perfilDe(sub: string): Perfil {
  return { id: sub, fundador: sub === FUNDADOR };
}

/** Linha do estado em portal_state: o fundador mantém "tiago"; cliente usa "u:<id>". */
export function idDoEstado(sub: string): string {
  return sub;
}

// Rotas que usam recursos pagos ou compartilhados (IA, avisos, cotações, fotos, briefings).
// Hoje ficam só com o fundador; quando a cobrança ligar, viram recursos do plano Pro.
const SO_FUNDADOR = [
  "/api/ai", "/api/comando", "/api/memoria", "/api/briefing", "/api/push", "/api/upload",
  "/api/imagem", "/api/uso", "/api/checkin-voz", "/api/bolsa", "/api/quotes", "/design",
];

export function rotaPermitida(pathname: string, perfil: Perfil): boolean {
  if (perfil.fundador) return true;
  return !SO_FUNDADOR.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export function donoDaRequisicao(req: Request): string | null {
  const v = req.headers.get(CABECALHO_DONO);
  return v && /^[A-Za-z0-9:_-]{1,64}$/.test(v) ? v : null;
}
