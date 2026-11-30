// Alocação por pesos-alvo (ARCA = 25% por letra): o aporte vai para quem está mais abaixo do alvo.
import { dividir, type Centavos } from "./money.ts";

export type Classe = { id: string; saldo: Centavos; peso: number };

export function alocarAporte(aporte: Centavos, classes: Classe[]): Record<string, Centavos> {
  const out: Record<string, Centavos> = {};
  if (!classes.length) return out;
  const somaPesos = classes.reduce((a, c) => a + Math.max(0, c.peso), 0) || classes.length;
  const total = classes.reduce((a, c) => a + c.saldo, 0) + aporte;
  const deficit = classes.map((c) => Math.max(0, (total * Math.max(0, c.peso)) / somaPesos - c.saldo));
  const soma = deficit.reduce((a, b) => a + b, 0);
  const partes = dividir(aporte, soma > 0 ? deficit : classes.map((c) => Math.max(0, c.peso) || 1));
  classes.forEach((c, i) => (out[c.id] = partes[i]));
  return out;
}

/** Percentual de cada classe e se está fora da banda (ex.: 15%–35%). */
export function bandas(classes: Classe[], min = 15, max = 35): { id: string; pct: number; fora: boolean }[] {
  const tot = classes.reduce((a, c) => a + c.saldo, 0);
  return classes.map((c) => {
    const pct = tot > 0 ? (c.saldo / tot) * 100 : 0;
    return { id: c.id, pct, fora: tot > 0 && (pct < min || pct > max) };
  });
}

export const ARCA: { id: "A" | "R" | "C" | "I"; nome: string }[] = [
  { id: "A", nome: "Ações BR" },
  { id: "R", nome: "Fundos imobiliários" },
  { id: "C", nome: "Caixa" },
  { id: "I", nome: "Internacional" },
];
