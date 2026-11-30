// Paridade: o domínio novo dá o mesmo resultado do portal v1 (até 1 centavo por caixa,
// e a soma do sábado é exatamente o que chegou, arredondado ao centavo).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { carregarLegado } from "./legado.ts";
import { planoDoSabado, ORDEM } from "../../lib/domain/presets/brasileiro-eua-semanal.ts";
import { cicloDe, addDays, ymd } from "../../lib/domain/calendario.ts";
import { alocarAporte } from "../../lib/domain/alocacao.ts";
import { fase, sequencia } from "../../lib/domain/progresso.ts";
import { centavos } from "../../lib/domain/money.ts";

function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const R = rng(20261129);
const dinheiro = (max: number) => Math.round(R() * max * 100) / 100;
const talvez = <T>(v: T, z: T) => (R() < 0.3 ? z : v);

function estadoAleatorio(sabados: Date[]) {
  const aportes: Record<string, { recebido: number; lance: number; reserva: number }> = {};
  for (const s of sabados) if (R() < 0.4) {
    const rec = dinheiro(5000);
    aportes[ymd(s)] = { recebido: rec, lance: dinheiro(rec / 2), reserva: dinheiro(rec / 3) };
  }
  const acordos = Array.from({ length: Math.floor(R() * 4) }, () => ({
    nome: "Credor", valor: dinheiro(800), inicio: "2026-" + String(1 + Math.floor(R() * 12)).padStart(2, "0"), n: Math.floor(R() * 30),
  }));
  return {
    cfg: {
      entrada: talvez(dinheiro(15000), 0), consorcio: talvez(dinheiro(1500), 0), lanceMensal: dinheiro(4000), lanceMeta: talvez(dinheiro(30000), 0),
      reservaMeta: talvez(dinheiro(20000), 0), pctReserva: Math.round(R() * 100) / 100, taxa: 0.05, aptoMeta: talvez(dinheiro(1e6), 0),
    },
    saldos: { lance: dinheiro(30000), reserva: dinheiro(20000), apto: dinheiro(1e6), A: dinheiro(5000), R: dinheiro(5000), C: dinheiro(5000), I: dinheiro(5000), arcaInvestir: dinheiro(3000) },
    acordos, aportes, checkins: {} as Record<string, unknown>,
  };
}

describe("paridade com o portal v1", () => {
  it("cicloDe = cycleOf em todos os sábados de 2026–2028", () => {
    const L = carregarLegado({});
    for (let d = new Date(2026, 0, 3); d < new Date(2029, 0, 1); d = addDays(d, 7)) {
      const a = L.cycleOf(d), b = cicloDe(d);
      assert.equal(b.idx, a.idx, ymd(d));
      assert.equal(b.mes, a.mes, ymd(d));
      assert.deepEqual(b.sats.map(ymd), a.sats.map(ymd), ymd(d));
    }
  });

  it("planoDoSabado = semana() em 3.000 estados aleatórios", () => {
    let casos = 0;
    for (let i = 0; i < 3000; i++) {
      const d = addDays(new Date(2026, 8, 5), 7 * Math.floor(R() * 80));
      const sats = cicloDe(d).sats;
      const S = estadoAleatorio(sats);
      const velho = carregarLegado(S).semana(d);
      const novo = planoDoSabado(S, d);
      if (novo.aluguel) {
        assert.ok(ORDEM.every((k) => Math.abs(centavos(velho.alloc[k])) <= 0), "aluguel sem cascata");
        continue;
      }
      casos++;
      for (const k of ORDEM) {
        const dif = Math.abs(centavos(velho.alloc[k]) - novo.alloc[k]);
        assert.ok(dif <= 1, `${ymd(d)} ${k}: v1=${velho.alloc[k]} v2=${novo.alloc[k] / 100}`);
      }
      const soma = ORDEM.reduce((a, k) => a + novo.alloc[k], 0);
      assert.equal(soma, novo.recebido, "a soma do sábado é o que chegou");
    }
    assert.ok(casos > 1500);
  });

  it("fase() e sequência iguais ao v1", () => {
    for (let i = 0; i < 500; i++) {
      const S = estadoAleatorio([]);
      assert.equal(fase(S.saldos, S.cfg as never).nome, carregarLegado(S).fase()[0]);
    }
    const hoje = new Date(2026, 10, 28);
    for (let i = 0; i < 200; i++) {
      const ds: string[] = [];
      let d = new Date(2026, 0, 3);
      while (d < hoje) { if (R() < 0.7) ds.push(ymd(d)); d = addDays(d, 7 * (R() < 0.1 ? 2 : 1)); }
      const checkins = Object.fromEntries(ds.map((x) => [x, {}]));
      const v = carregarLegado({ checkins }, hoje).streaks();
      const ref = addDays(hoje, -((hoje.getDay() + 1) % 7));
      const n = sequencia(ds, ref);
      assert.deepEqual([n.atual, n.melhor, n.total], [v.atual, v.melhor, v.total]);
    }
  });

  it("alocação da ARCA = arcaAlloc() (até 1 centavo)", () => {
    for (let i = 0; i < 1000; i++) {
      const S = estadoAleatorio([]);
      const v = carregarLegado(S).arcaAlloc();
      const n = alocarAporte(centavos(S.saldos.arcaInvestir), (["A", "R", "C", "I"] as const).map((id) => ({ id, saldo: centavos(S.saldos[id]), peso: 1 })));
      (["A", "R", "C", "I"] as const).forEach((k, j) => assert.ok(Math.abs(centavos(v[j]) - n[k]) <= 1, `${k}: ${v[j]} vs ${n[k]}`));
    }
  });
});
