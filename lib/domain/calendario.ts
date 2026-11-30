// Calendário de pagamento semanal (sábados) com o "sábado do aluguel".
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

function diasAte(d: Date, dia: number): number {
  if (d.getDate() < dia) return dia - d.getDate();
  const n = new Date(d.getFullYear(), d.getMonth() + 1, dia);
  return Math.round((n.getTime() - d.getTime()) / 864e5);
}

/** O sábado do aluguel é o último sábado antes do dia do aluguel (1 a 7 dias antes). */
export function ehSabadoDoAluguel(d: Date, diaAluguel = 5): boolean {
  const x = diasAte(d, diaAluguel);
  return x >= 1 && x <= 7;
}

export type Ciclo = { rent: Date; idx: number; sats: Date[]; mes: string };

/** Ciclo do mês: o sábado do aluguel e os sábados de cascata seguintes. idx 0 = aluguel. */
export function cicloDe(d: Date, diaAluguel = 5): Ciclo {
  let r = d;
  let i = 0;
  while (!ehSabadoDoAluguel(r, diaAluguel) && i < 8) {
    r = addDays(r, -7);
    i++;
  }
  const sats: Date[] = [];
  let s = addDays(r, 7);
  while (!ehSabadoDoAluguel(s, diaAluguel) && sats.length < 6) {
    sats.push(s);
    s = addDays(s, 7);
  }
  const first = sats[0] || addDays(r, 7);
  return { rent: r, idx: i, sats, mes: first.getFullYear() + "-" + pad(first.getMonth() + 1) };
}

export function mesesEntre(inicio: string, mes: string): number {
  const p = inicio.split("-");
  const m = mes.split("-");
  return (+m[0] - +p[0]) * 12 + (+m[1] - +p[1]);
}
