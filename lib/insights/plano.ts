// Utilidades de data e de plano usadas pelo motor de insights.
// A cascata em si mora em lib/domain (única fonte); tests/golden prova a paridade com o portal v1.
import type { EstadoInsights } from "./types.ts";
import { cicloDe, type Ciclo as DomCiclo } from "../domain/calendario.ts";
import { paraDecimal } from "../domain/money.ts";
import { ORDEM, planoDoSabado as planoDominio, type Caixa, type EstadoPreset } from "../domain/presets/brasileiro-eua-semanal.ts";

export function num(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  let s = String(v ?? "").trim();
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

export function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function ymd(d: Date): string {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

export function parse(s: string): Date {
  const p = s.split("-");
  return new Date(+p[0], +p[1] - 1, +(p[2] || 1));
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function diasEntre(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 864e5);
}

export function reais(v: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Math.round((v || 0) * 100) / 100);
}

export function mesLongo(d: Date): string {
  return d.toLocaleDateString("pt-BR", { month: "long" });
}

export function satOnOrAfter(d: Date): Date {
  return addDays(d, (6 - d.getDay() + 7) % 7);
}

export type Ciclo = DomCiclo;

export function cycleOf(d: Date): Ciclo {
  return cicloDe(d);
}

export type PlanoSabado = {
  data: Date;
  aluguel: boolean;
  idx: number;
  alloc: Record<Caixa, number>;
};

// A conta vem do domínio (lib/domain); aqui só volta para reais, como as telas esperam.
export function planoDoSabado(estado: EstadoInsights, d: Date): PlanoSabado {
  const p = planoDominio(estado as EstadoPreset, d);
  const alloc = { consorcio: 0, acordos: 0, lance: 0, reserva: 0, arca: 0 };
  for (const k of ORDEM) alloc[k] = paraDecimal(p.alloc[k]);
  return { data: d, aluguel: p.aluguel, idx: p.idx, alloc };
}

export function proximoDiaDoMes(hoje: Date, dia: number): Date {
  let d = new Date(hoje.getFullYear(), hoje.getMonth(), dia);
  if (diasEntre(hoje, d) < 0) d = new Date(hoje.getFullYear(), hoje.getMonth() + 1, dia);
  return d;
}

export function addMonths(ano: number, mes: number, n: number): Date {
  return new Date(ano, mes - 1 + n, 1);
}

export function diasArcaParada(estado: EstadoInsights, hoje: Date): number | null {
  if (!(num(estado.saldos?.arcaInvestir) > 0)) return 0;
  const movs = (estado.caixinhasMov || [])
    .filter((m) => m && m.caixinha === "arcaInvestir" && m.data)
    .slice()
    .sort((a, b) => (a.data! < b.data! ? -1 : 1));
  let desde: string | null = null;
  let bal = 0;
  if (movs.length) {
    for (const m of movs) {
      if (m.tipo === "deposito") {
        if (bal <= 0.004) desde = m.data!;
        bal += num(m.valor);
      } else {
        bal -= num(m.valor);
        if (bal <= 0.004) {
          bal = 0;
          desde = null;
        }
      }
    }
  }
  if (!desde) {
    const ks = Object.keys(estado.aportes || {})
      .filter((k) => estado.aportes?.[k] && num(estado.aportes[k]?.arca) > 0)
      .sort();
    if (ks.length) desde = ks[ks.length - 1];
  }
  if (!desde) return null;
  return Math.max(0, diasEntre(parse(desde), hoje));
}

export function rm(taxa: number): number {
  return Math.pow(1 + taxa, 1 / 12) - 1;
}

export function metaMensalLance(estado: EstadoInsights, d: Date): number {
  const cyc = cycleOf(d);
  if (cyc.idx === 0) {
    const seguinte = cyc.sats[0];
    if (!seguinte) return 0;
    return metaMensalLance(estado, seguinte);
  }
  const C = estado.cfg || {};
  let exL = 0;
  for (const s of cyc.sats) {
    const a = estado.aportes?.[ymd(s)];
    if (a) exL += num(a.lance);
  }
  const lanceAntes = num(estado.saldos?.lance) - exL;
  const lanceMeta = num(C.lanceMeta);
  const lanceMensal = num(C.lanceMensal);
  if (lanceAntes >= lanceMeta) return 0;
  return Math.min(lanceMensal, Math.max(0, lanceMeta - lanceAntes));
}

export function nperAnos(pmt: number, pv: number, meta: number, taxa: number): number | null {
  const r = rm(taxa);
  if (!(r > 0)) return null;
  if (pv >= meta) return 0;
  if (!(pmt > 0)) return null;
  return Math.log((meta * r + pmt) / (pv * r + pmt)) / Math.log(1 + r) / 12;
}
