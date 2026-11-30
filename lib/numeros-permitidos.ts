// Trava de honestidade: o texto da IA só pode citar números que vieram dos fatos calculados pelo app.

function variacoes(n: number): string[] {
  const out = new Set<string>();
  const add = (x: number) => {
    if (!Number.isFinite(x)) return;
    const r = Math.round(x);
    out.add(String(r));
    out.add(r.toLocaleString("pt-BR"));
    out.add(x.toFixed(2).replace(".", ","));
    out.add(x.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    out.add(x.toLocaleString("pt-BR", { maximumFractionDigits: 1 }));
  };
  add(n);
  return [...out];
}

/** Números que o texto pode citar: os dos fatos + poucos números de regras comuns (ex.: "espere 30 dias"). */
export function permitidos(fatos: Record<string, unknown>): Set<string> {
  const s = new Set<string>();
  for (const i of [1, 2, 3, 7, 10, 15, 30]) s.add(String(i));
  const visitar = (v: unknown) => {
    if (typeof v === "number") variacoes(v).forEach((x) => s.add(x));
    else if (Array.isArray(v)) v.forEach(visitar);
    else if (v && typeof v === "object") Object.values(v).forEach(visitar);
  };
  visitar(fatos);
  return s;
}

/** true se todo número do texto estiver entre os permitidos. */
export function soNumerosPermitidos(texto: string, ok: Set<string>): boolean {
  const achados = texto.match(/\d[\d.,]*\d|\d/g) || [];
  return achados.every((t) => ok.has(t.replace(/[.,]$/, "")));
}
