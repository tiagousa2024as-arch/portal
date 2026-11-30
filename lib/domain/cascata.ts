// Motor da cascata: o dinheiro enche cada caixa em ordem, uma antes da próxima.
// É puro e configurável; o plano do Tiago é só um preset (presets/brasileiro-eua-semanal.ts).
import type { Centavos } from "./money.ts";

export type Passo = {
  id: string;
  nome: string;
  /** quanto este passo pede neste ciclo, em centavos */
  alvo: Centavos;
};

export type Cascata = {
  passos: Passo[];
  /** para onde vai o que sobrar depois de todos os alvos */
  transbordo: string;
};

export type Plano = Record<string, Centavos>;

export function despejar(total: Centavos, c: Cascata): Plano {
  const out: Plano = {};
  let resta = Math.max(0, total);
  for (const p of c.passos) {
    const v = Math.min(resta, Math.max(0, p.alvo));
    out[p.id] = v;
    resta -= v;
  }
  if (resta > 0) out[c.transbordo] = (out[c.transbordo] || 0) + resta;
  return out;
}

/** O que ESTE pagamento enche, dado quanto já entrou antes no mesmo ciclo. */
export function planoIncremental(antes: Centavos, recebido: Centavos, c: Cascata): Plano {
  const a = despejar(antes, c);
  const b = despejar(antes + Math.max(0, recebido), c);
  const out: Plano = {};
  for (const p of c.passos) out[p.id] = Math.max(0, (b[p.id] || 0) - (a[p.id] || 0));
  if (!(c.transbordo in out)) out[c.transbordo] = Math.max(0, (b[c.transbordo] || 0) - (a[c.transbordo] || 0));
  return out;
}

export type Explicacao = { id: string; nome: string; valor: Centavos; alvo: Centavos; faltaDepois: Centavos };

export function explicar(plano: Plano, c: Cascata, jaNoCiclo: Plano = {}): Explicacao[] {
  return c.passos.map((p) => {
    const valor = plano[p.id] || 0;
    const feito = (jaNoCiclo[p.id] || 0) + valor;
    return { id: p.id, nome: p.nome, valor, alvo: p.alvo, faltaDepois: Math.max(0, p.alvo - feito) };
  });
}
