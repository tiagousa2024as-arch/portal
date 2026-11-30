"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { centavos, formatar, type Moeda } from "@/lib/domain/money";
import { simular, type CaixaSim } from "@/lib/domain/simulador";
import { track } from "@/lib/track";

type Linha = { id: string; nome: string; dica: string; tipo: "semanal" | "meta"; valor: string; ligada: boolean; cor: string; fem?: boolean };

const INICIAIS: Linha[] = [
  { id: "contas", nome: "Contas da semana", dica: "aluguel, luz, celular", tipo: "semanal", valor: "250", ligada: true, cor: "var(--lp-c1)" },
  { id: "dividas", nome: "Dívidas", dica: "parcela dos acordos", tipo: "semanal", valor: "60", ligada: true, cor: "var(--lp-c2)" },
  { id: "reserva", nome: "Reserva de emergência", dica: "meta total", tipo: "meta", valor: "3000", ligada: true, cor: "var(--lp-c3)", fem: true },
  { id: "sonho", nome: "Seu sonho", dica: "carro, casa, a volta ao Brasil", tipo: "meta", valor: "10000", ligada: true, cor: "var(--lp-c4)" },
];

function prazo(semanas: number | null, fem = false): string {
  const pronto = fem ? "pronta" : "pronto";
  if (semanas == null) return "não se completa em 5 anos com esses valores";
  if (semanas === 0) return fem ? "já está completa" : "já está completo";
  if (semanas === 1) return `fica ${pronto} na próxima semana`;
  const meses = semanas / 4.33;
  if (semanas < 9) return `fica ${pronto} em ${semanas} semanas`;
  if (meses < 24) return `fica ${pronto} em ${semanas} semanas (cerca de ${Math.round(meses)} meses)`;
  return `fica ${pronto} em cerca de ${(meses / 12).toFixed(1).replace(".", ",")} anos`;
}

export default function Simulador() {
  const [moeda, setMoeda] = useState<Moeda>("USD");
  const [pagamento, setPagamento] = useState("750");
  const [linhas, setLinhas] = useState<Linha[]>(INICIAIS);
  const usou = useRef(false);

  const caixas: CaixaSim[] = useMemo(
    () =>
      linhas
        .filter((l) => l.ligada)
        .map((l) => (l.tipo === "semanal" ? { id: l.id, nome: l.nome, tipo: "semanal", porSemana: centavos(l.valor) } : { id: l.id, nome: l.nome, tipo: "meta", total: centavos(l.valor) })),
    [linhas],
  );
  const pago = centavos(pagamento);
  const r = useMemo(() => simular(pago, caixas), [pago, caixas]);
  const fmt = (c: number) => formatar(c, moeda);

  function mexeu() {
    if (!usou.current) {
      usou.current = true;
      track("simulator_used");
    }
  }
  function mudar(id: string, campo: "valor" | "ligada", v: string | boolean) {
    mexeu();
    setLinhas((ls) => ls.map((l) => (l.id === id ? { ...l, [campo]: v } : l)));
  }

  const [anim, setAnim] = useState(0);
  useEffect(() => setAnim((n) => n + 1), [pago, caixas]);

  return (
    <section className="lp-sim" aria-labelledby="sim-titulo">
      <div className="lp-sim-head">
        <h2 id="sim-titulo">Faça a sua cascata</h2>
        <div className="lp-seg" role="group" aria-label="Moeda em que você recebe">
          {(["USD", "BRL"] as Moeda[]).map((m) => (
            <button key={m} type="button" aria-pressed={moeda === m} onClick={() => { mexeu(); setMoeda(m); }}>
              {m === "USD" ? "US$" : "R$"}
            </button>
          ))}
        </div>
      </div>

      <label className="lp-field lp-field-big">
        <span>Quanto você recebeu esta semana?</span>
        <div className="lp-money">
          <i aria-hidden="true">{moeda === "USD" ? "US$" : "R$"}</i>
          <input inputMode="decimal" value={pagamento} onChange={(e) => { mexeu(); setPagamento(e.target.value); }} aria-describedby="sim-ex" />
        </div>
        <small id="sim-ex">Valores de exemplo. Mude à vontade, nada é salvo.</small>
      </label>

      <ol className="lp-boxes">
        {linhas.map((l) => {
          const v = l.ligada ? r.primeira[l.id] || 0 : 0;
          const alvo = l.tipo === "semanal" ? centavos(l.valor) : centavos(l.valor);
          const pct = l.tipo === "semanal" ? (alvo > 0 ? Math.min(100, (v / alvo) * 100) : 0) : alvo > 0 ? Math.min(100, (v / alvo) * 100) : 0;
          return (
            <li key={l.id} className={"lp-box" + (l.ligada ? "" : " is-off")} style={{ ["--c" as string]: l.cor }}>
              <label className="lp-switch">
                <input type="checkbox" checked={l.ligada} onChange={(e) => mudar(l.id, "ligada", e.target.checked)} />
                <span className="lp-box-name">{l.nome}</span>
                <small>{l.dica}</small>
              </label>
              <label className="lp-box-input">
                <span className="lp-sr">{l.tipo === "semanal" ? `${l.nome}: valor por semana` : `${l.nome}: meta total`}</span>
                <input inputMode="decimal" value={l.valor} disabled={!l.ligada} onChange={(e) => mudar(l.id, "valor", e.target.value)} />
                <em>{l.tipo === "semanal" ? "/semana" : "meta"}</em>
              </label>
              <div className="lp-bar" role="img" aria-label={`${l.nome}: recebe ${fmt(v)} nesta semana`}>
                <b key={anim} style={{ width: pct + "%" }} />
              </div>
              <span className="lp-box-v">{fmt(v)}</span>
            </li>
          );
        })}
        <li className="lp-box lp-box-sobra" style={{ ["--c" as string]: "var(--lp-c5)" }}>
          <span className="lp-box-name">Investimentos</span>
          <small>o que sobra depois das caixas acima</small>
          <span className="lp-box-v">{fmt(r.sobraPorSemana)}</span>
        </li>
      </ol>

      <div className="lp-sim-out" aria-live="polite">
        {linhas.filter((l) => l.ligada && l.tipo === "meta").map((l) => (
          <p key={l.id}>
            <b>{l.nome}</b> {prazo(r.semanasAte[l.id] ?? null, l.fem)}.
          </p>
        ))}
        {pago <= 0 && <p>Digite quanto chegou para ver a cascata encher.</p>}
      </div>
    </section>
  );
}
