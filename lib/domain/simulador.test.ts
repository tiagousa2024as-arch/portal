import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { simular } from "./simulador.ts";

describe("simulador da cascata", () => {
  const caixas = [
    { id: "aluguel", nome: "Aluguel", tipo: "semanal" as const, porSemana: 25000 },
    { id: "divida", nome: "Dívida", tipo: "semanal" as const, porSemana: 5000 },
    { id: "reserva", nome: "Reserva", tipo: "meta" as const, total: 300000 },
    { id: "sonho", nome: "Sonho", tipo: "meta" as const, total: 100000 },
  ];
  it("a primeira semana enche em ordem e o resto fica de sobra", () => {
    const r = simular(50000, caixas);
    assert.deepEqual(r.primeira, { aluguel: 25000, divida: 5000, reserva: 20000, sonho: 0 });
  });
  it("conta as semanas até cada meta encher, uma depois da outra", () => {
    const r = simular(50000, caixas);
    assert.equal(r.semanasAte.reserva, 15); // 20.000/semana → 300.000
    assert.equal(r.semanasAte.sonho, 20); // depois da reserva, 20.000/semana → 100.000
  });
  it("pagamento que só cobre as contas não enche meta nenhuma", () => {
    const r = simular(30000, caixas, 104);
    assert.equal(r.semanasAte.reserva, null);
    assert.equal(r.semanasAte.sonho, null);
  });
  it("nunca cria nem perde centavo", () => {
    const r = simular(12345, caixas);
    for (const s of r.semanas) assert.equal(Object.values(s.plano).reduce((a, b) => a + b, 0), 12345);
  });
});
