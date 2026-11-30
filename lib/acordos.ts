// Dia de vencimento de um acordo. O dia vem do próprio acordo (campo `dia`).
// Contas antigas sem `dia` podem receber o dia por uma variável de ambiente no servidor
// (ACORDOS_DIAS="nome:dia,nome:dia"), para nenhum nome de credor ficar no código.

export type AcordoComDia = { nome?: string; valor?: number; inicio?: string; n?: number; dia?: number };

export function diaValido(v: unknown): number | null {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 31 ? n : null;
}

export function lerDiasLegados(env: string | undefined = process.env.ACORDOS_DIAS): Record<string, number> {
  const out: Record<string, number> = {};
  for (const par of (env || "").split(",")) {
    const i = par.lastIndexOf(":");
    if (i <= 0) continue;
    const nome = par.slice(0, i).trim().toLowerCase();
    const dia = diaValido(par.slice(i + 1).trim());
    if (nome && dia) out[nome] = dia;
  }
  return out;
}

export function diaDoAcordo(a: AcordoComDia, legados: Record<string, number> = lerDiasLegados()): number | null {
  return diaValido(a.dia) ?? legados[(a.nome || "").trim().toLowerCase()] ?? null;
}

// Preenche `dia` nos acordos que ainda não têm, usando a variável de ambiente. Não muda mais nada.
export function completarDias<T extends { acordos?: unknown }>(estado: T, legados: Record<string, number> = lerDiasLegados()): T {
  if (!estado || !Array.isArray(estado.acordos) || !Object.keys(legados).length) return estado;
  let mudou = false;
  const acordos = (estado.acordos as AcordoComDia[]).map((a) => {
    if (!a || typeof a !== "object" || diaValido(a.dia)) return a;
    const dia = legados[(a.nome || "").trim().toLowerCase()];
    if (!dia) return a;
    mudou = true;
    return { ...a, dia };
  });
  return mudou ? { ...estado, acordos } : estado;
}
