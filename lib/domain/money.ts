// Dinheiro em centavos inteiros. Nada de float para valor exibido como fato.
export type Moeda = "BRL" | "USD" | "EUR";
export type Centavos = number; // inteiro seguro

export function centavos(valor: unknown): Centavos {
  const n = typeof valor === "number" ? valor : parseDecimal(valor);
  if (!Number.isFinite(n)) return 0;
  // arredonda meio para longe do zero, corrigindo o erro binário (1.005 → 101)
  const x = Math.abs(n) * 100;
  const r = Math.round(x + Number.EPSILON * Math.max(1, x));
  return n < 0 ? -r : r;
}

export function parseDecimal(v: unknown): number {
  let s = String(v ?? "").trim();
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

export function paraDecimal(c: Centavos): number {
  return c / 100;
}

export function somar(...cs: Centavos[]): Centavos {
  return cs.reduce((a, b) => a + b, 0);
}

/** Divide `total` pelos pesos sem perder nem criar centavo (maior resto). */
export function dividir(total: Centavos, pesos: number[]): Centavos[] {
  if (!pesos.length) return [];
  const limpos = pesos.map((p) => (Number.isFinite(p) && p > 0 ? p : 0));
  const soma = limpos.reduce((a, b) => a + b, 0);
  const base = soma > 0 ? limpos : limpos.map(() => 1);
  const s = base.reduce((a, b) => a + b, 0);
  const brutos = base.map((p) => (total * p) / s);
  const out = brutos.map((b) => Math.floor(b));
  let sobra = total - out.reduce((a, b) => a + b, 0);
  const ordem = brutos.map((b, i) => [b - Math.floor(b), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; sobra > 0 && k < ordem.length; k++, sobra--) out[ordem[k][1]] += 1;
  return out;
}

export function formatar(c: Centavos, moeda: Moeda = "BRL", locale = moeda === "BRL" ? "pt-BR" : "en-US"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: moeda }).format(c / 100);
}

export type Conversao = { de: Moeda; para: Moeda; taxa: number; em: string; origem: Centavos; destino: Centavos };

/** Converte guardando a taxa e o momento (a taxa diz quantos `para` vale 1 `de`). */
export function converter(origem: Centavos, de: Moeda, para: Moeda, taxa: number, em: Date | string = new Date()): Conversao {
  if (!(taxa > 0)) throw new Error("taxa de câmbio inválida");
  return { de, para, taxa, em: typeof em === "string" ? em : em.toISOString(), origem, destino: Math.round(origem * taxa) };
}
