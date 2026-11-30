// Simulador da cascata para quem ainda não tem conta: semana a semana, o pagamento
// enche as caixas em ordem. Contas e dívidas pedem um valor por semana; metas têm um total.
import { despejar, type Cascata } from "./cascata.ts";
import type { Centavos } from "./money.ts";

export type CaixaSim =
  | { id: string; nome: string; tipo: "semanal"; porSemana: Centavos }
  | { id: string; nome: string; tipo: "meta"; total: Centavos; jaTem?: Centavos };

export type Semana = { semana: number; plano: Record<string, Centavos>; saldos: Record<string, Centavos> };

export type ResultadoSim = {
  primeira: Record<string, Centavos>;
  semanas: Semana[];
  /** semana em que cada meta fica cheia (null = não enche no horizonte) */
  semanasAte: Record<string, number | null>;
  sobraPorSemana: Centavos;
};

export function simular(pagamento: Centavos, caixas: CaixaSim[], horizonte = 260): ResultadoSim {
  const saldos: Record<string, Centavos> = {};
  const semanasAte: Record<string, number | null> = {};
  for (const c of caixas) {
    saldos[c.id] = c.tipo === "meta" ? Math.max(0, c.jaTem || 0) : 0;
    if (c.tipo === "meta") semanasAte[c.id] = saldos[c.id] >= c.total ? 0 : null;
  }
  const semanas: Semana[] = [];
  let primeira: Record<string, Centavos> = {};
  let sobraPorSemana = 0;
  for (let w = 1; w <= horizonte; w++) {
    const cascata: Cascata = {
      passos: caixas.map((c) => ({ id: c.id, nome: c.nome, alvo: c.tipo === "semanal" ? c.porSemana : Math.max(0, c.total - saldos[c.id]) })),
      transbordo: "__sobra",
    };
    const plano = despejar(Math.max(0, pagamento), cascata);
    for (const c of caixas) {
      saldos[c.id] += plano[c.id] || 0;
      if (c.tipo === "meta" && semanasAte[c.id] == null && saldos[c.id] >= c.total) semanasAte[c.id] = w;
    }
    if (w === 1) { primeira = plano; sobraPorSemana = plano.__sobra || 0; }
    if (w <= 52) semanas.push({ semana: w, plano, saldos: { ...saldos } });
    const metasAbertas = caixas.some((c) => c.tipo === "meta" && semanasAte[c.id] == null);
    if (!metasAbertas && w >= 52) break;
  }
  return { primeira, semanas, semanasAte, sobraPorSemana };
}
