// Do que a pessoa contou (interpretado pela IA) para os números da cascata (calculados aqui).
// A IA só extrai fatos ditos; este código faz toda a conta.

export type Moeda = "BRL" | "USD" | "EUR";
export type Periodicidade = "dia" | "semana" | "quinzena" | "mes";

export type PerfilBruto = {
  nome?: string | null;
  renda?: { valor: number; periodicidade: Periodicidade; diasPorSemana?: number | null; moeda?: Moeda | null } | null;
  contasFixasMes?: { valor: number; moeda?: Moeda | null } | null;
  dividas?: { nome?: string | null; parcela: number; parcelasRestantes?: number | null; moeda?: Moeda | null }[] | null;
  metaPrincipal?: { nome?: string | null; valor?: number | null; moeda?: Moeda | null } | null;
  guardarPorMesMeta?: number | null;
  reservaMeses?: number | null;
};

export type PlanoInicial = {
  nome: string;
  entrada: number;
  consorcio: number; // contas fixas por mês
  metaNome: string;
  lanceMeta: number;
  lanceMensal: number;
  reservaMeta: number;
  acordos: { nome: string; valor: number; inicio: string; n: number }[];
  moedaRenda: Moeda;
  observacoes: string[];
};

const SEMANAS_POR_MES = 4.33;

export function fatorMensal(p: Periodicidade, diasPorSemana?: number | null): number {
  if (p === "dia") return Math.min(7, Math.max(1, diasPorSemana || 5)) * SEMANAS_POR_MES;
  if (p === "semana") return SEMANAS_POR_MES;
  if (p === "quinzena") return 2.17;
  return 1;
}

const ok = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0);
const reais = (n: number) => Math.round(n);

export function paraReais(valor: number, moeda: Moeda | null | undefined, cambio: number): number {
  const taxa = moeda && moeda !== "BRL" ? (cambio > 0 ? cambio : 0) : 1;
  return ok(valor) * taxa;
}

export function mesAtual(hoje: Date = new Date()): string {
  return hoje.getFullYear() + "-" + String(hoje.getMonth() + 1).padStart(2, "0");
}

/** Monta o plano inicial. `cambio` = quantos reais vale 1 dólar/euro (a pessoa confirma na tela). */
export function planoDoPerfil(p: PerfilBruto, cambio: number, hoje: Date = new Date()): PlanoInicial {
  const obs: string[] = [];
  const moedaRenda = (p.renda?.moeda || "BRL") as Moeda;
  const entrada = p.renda ? reais(paraReais(ok(p.renda.valor) * fatorMensal(p.renda.periodicidade, p.renda.diasPorSemana), moedaRenda, cambio)) : 0;
  if (p.renda && p.renda.periodicidade !== "mes") obs.push("Sua renda virou um valor por mês para a cascata.");
  if (moedaRenda !== "BRL") obs.push("Valores em " + (moedaRenda === "USD" ? "dólar" : "euro") + " convertidos pela cotação que você confirmar.");

  const consorcio = p.contasFixasMes ? reais(paraReais(p.contasFixasMes.valor, p.contasFixasMes.moeda || moedaRenda, cambio)) : 0;
  const acordos = (p.dividas || [])
    .filter((d) => ok(d.parcela) > 0)
    .slice(0, 10)
    .map((d, i) => ({
      nome: String(d.nome || "Dívida " + (i + 1)).slice(0, 40),
      valor: reais(paraReais(d.parcela, d.moeda || moedaRenda, cambio)),
      inicio: mesAtual(hoje),
      n: Math.min(360, Math.max(1, Math.round(ok(d.parcelasRestantes || 0) || 12))),
    }));
  const dividasMes = acordos.reduce((a, d) => a + d.valor, 0);
  const sobra = Math.max(0, entrada - consorcio - dividasMes);

  const metaNome = String(p.metaPrincipal?.nome || "").trim().slice(0, 60) || "Meta principal";
  const lanceMeta = p.metaPrincipal?.valor ? reais(paraReais(p.metaPrincipal.valor, p.metaPrincipal.moeda || "BRL", cambio)) : 0;
  let lanceMensal = ok(p.guardarPorMesMeta || 0) ? reais(p.guardarPorMesMeta as number) : Math.floor((sobra * 0.3) / 10) * 10;
  if (lanceMeta > 0) lanceMensal = Math.min(lanceMensal, lanceMeta);
  if (!ok(p.guardarPorMesMeta || 0) && lanceMensal > 0) obs.push("Sugeri guardar 30% do que sobra para a sua meta. Ajuste se quiser.");

  const meses = Math.min(12, Math.max(1, Math.round(ok(p.reservaMeses || 0) || 6)));
  const reservaMeta = reais((consorcio + dividasMes) * meses);
  if (reservaMeta > 0) obs.push("Reserva sugerida: " + meses + " meses das suas contas fixas e dívidas.");
  if (sobra === 0 && entrada > 0) obs.push("Hoje as contas consomem toda a renda. A cascata começa pelas contas e pelas dívidas.");

  return { nome: String(p.nome || "").trim().slice(0, 60), entrada, consorcio, metaNome, lanceMeta, lanceMensal, reservaMeta, acordos, moedaRenda, observacoes: obs };
}
