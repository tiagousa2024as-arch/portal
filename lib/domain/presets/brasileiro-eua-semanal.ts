// Preset "Brasileiro nos EUA — pagamento semanal": o plano que o Tiago usa.
// Ordem: consórcio → acordos → lance → reserva → ARCA. O que sobra vai para a reserva,
// ou para a ARCA quando a reserva está cheia. Sábado do aluguel = só aluguel.
import { cicloDe, mesesEntre, ymd, type Ciclo } from "../calendario.ts";
import { planoIncremental, type Cascata } from "../cascata.ts";
import { centavos, parseDecimal, type Centavos } from "../money.ts";

export type EstadoPreset = {
  cfg?: { entrada?: unknown; consorcio?: unknown; lanceMensal?: unknown; lanceMeta?: unknown; reservaMeta?: unknown; pctReserva?: unknown };
  saldos?: { lance?: unknown; reserva?: unknown };
  acordos?: { nome?: string; valor?: unknown; inicio?: string; n?: unknown }[];
  aportes?: Record<string, { recebido?: unknown; lance?: unknown; reserva?: unknown } | undefined>;
};

export const ORDEM = ["consorcio", "acordos", "lance", "reserva", "arca"] as const;
export type Caixa = (typeof ORDEM)[number];
export const NOMES: Record<Caixa, string> = { consorcio: "Consórcio", acordos: "Acordos", lance: "Lance", reserva: "Reserva", arca: "ARCA – a investir" };

const n = parseDecimal;

export function acordosNoMes(e: EstadoPreset, mes: string): Centavos {
  let t = 0;
  for (const a of e.acordos || []) {
    if (!a.inicio || !(n(a.n) > 0)) continue;
    const k = mesesEntre(a.inicio, mes);
    if (k >= 0 && k < n(a.n)) t += centavos(a.valor);
  }
  return t;
}

export type Metas = Record<Caixa, Centavos> & { cheia: boolean };

/** Quanto cada caixa pede no ciclo do mês (mesma regra do portal v1). */
export function metasDoCiclo(e: EstadoPreset, cyc: Ciclo): Metas {
  const C = e.cfg || {};
  const entrada = n(C.entrada), consorcio = n(C.consorcio), lanceMeta = n(C.lanceMeta);
  const reservaMeta = n(C.reservaMeta), pct = n(C.pctReserva), lanceMensal = n(C.lanceMensal);
  let exL = 0, exR = 0;
  for (const s of cyc.sats) {
    const a = e.aportes?.[ymd(s)];
    if (a) { exL += n(a.lance); exR += n(a.reserva); }
  }
  const lanceAntes = n(e.saldos?.lance) - exL;
  const resAntes = n(e.saldos?.reserva) - exR;
  const ac = acordosNoMes(e, cyc.mes) / 100;
  const lance = lanceAntes >= lanceMeta ? 0 : Math.min(lanceMensal, Math.max(0, lanceMeta - lanceAntes));
  const cheia = reservaMeta > 0 && resAntes >= reservaMeta;
  const base = entrada - consorcio - lance;
  const res = cheia ? 0 : Math.max(0, Math.min(base * pct - ac / 2, reservaMeta > 0 ? reservaMeta - resAntes : 1e13, entrada - consorcio - ac - lance));
  const arca = Math.max(0, entrada - consorcio - ac - lance - res);
  return { consorcio: centavos(consorcio), acordos: centavos(ac), lance: centavos(lance), reserva: centavos(res), arca: centavos(arca), cheia };
}

export function cascataDoCiclo(m: Metas): Cascata {
  return { passos: ORDEM.map((id) => ({ id, nome: NOMES[id], alvo: m[id] })), transbordo: m.cheia ? "arca" : "reserva" };
}

export type PlanoDoSabado = { data: Date; aluguel: boolean; idx: number; recebido: Centavos; alloc: Record<Caixa, Centavos>; metas: Metas | null; feito: boolean };

const ZERO = (): Record<Caixa, Centavos> => ({ consorcio: 0, acordos: 0, lance: 0, reserva: 0, arca: 0 });

/**
 * Plano de um sábado. `recebido` = o que chegou (se omitido: o aporte salvo, ou entrada/3).
 */
export function planoDoSabado(e: EstadoPreset, d: Date, recebido?: number | null): PlanoDoSabado {
  const cyc = cicloDe(d);
  const key = ymd(d);
  const feito = !!e.aportes?.[key];
  if (cyc.idx === 0) return { data: d, aluguel: true, idx: 0, recebido: 0, alloc: ZERO(), metas: null, feito };
  const m = metasDoCiclo(e, cyc);
  let antes = 0;
  let meu = centavos(n(e.cfg?.entrada) / 3);
  for (const s of cyc.sats) {
    const k = ymd(s);
    const a = e.aportes?.[k];
    if (k === key) {
      if (a && a.recebido != null) meu = centavos(a.recebido);
      else if (recebido != null) meu = centavos(recebido);
      break;
    }
    antes += a ? centavos(a.recebido) : 0;
  }
  const p = planoIncremental(antes, meu, cascataDoCiclo(m));
  const alloc = ZERO();
  for (const k of ORDEM) alloc[k] = p[k] || 0;
  return { data: d, aluguel: false, idx: cyc.idx, recebido: meu, alloc, metas: m, feito };
}
