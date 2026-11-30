import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { fatorMensal, planoDoPerfil } from "./perfil.ts";

const HOJE = new Date(2026, 10, 29);

describe("perfil → plano inicial", () => {
  it("diária em dólar vira renda mensal em reais pela cotação confirmada", () => {
    const p = planoDoPerfil({ renda: { valor: 150, periodicidade: "dia", diasPorSemana: 5, moeda: "USD" } }, 5, HOJE);
    assert.equal(p.entrada, Math.round(150 * 5 * 4.33 * 5)); // 16238
    assert.equal(p.moedaRenda, "USD");
  });
  it("contas, dívidas, meta e reserva", () => {
    const p = planoDoPerfil({
      nome: "Ana",
      renda: { valor: 4000, periodicidade: "mes", moeda: "BRL" },
      contasFixasMes: { valor: 1500 },
      dividas: [{ nome: "Cartão", parcela: 300, parcelasRestantes: 10 }],
      metaPrincipal: { nome: "Carro", valor: 40000 },
    }, 5, HOJE);
    assert.equal(p.consorcio, 1500);
    assert.deepEqual(p.acordos, [{ nome: "Cartão", valor: 300, inicio: "2026-11", n: 10 }]);
    assert.equal(p.lanceMensal, 660); // 30% de (4000-1500-300)=2200 → 660
    assert.equal(p.reservaMeta, (1500 + 300) * 6);
    assert.equal(p.metaNome, "Carro");
    assert.equal(p.lanceMeta, 40000);
  });
  it("não inventa: sem dados, tudo zero e meta genérica", () => {
    const p = planoDoPerfil({}, 5, HOJE);
    assert.deepEqual([p.entrada, p.consorcio, p.lanceMeta, p.lanceMensal, p.reservaMeta, p.acordos.length], [0, 0, 0, 0, 0, 0]);
    assert.equal(p.metaNome, "Meta principal");
  });
  it("valores absurdos ou negativos não passam", () => {
    const p = planoDoPerfil({ renda: { valor: -10, periodicidade: "mes" }, dividas: [{ parcela: NaN }] }, 5, HOJE);
    assert.equal(p.entrada, 0);
    assert.equal(p.acordos.length, 0);
  });
  it("fatores de periodicidade", () => {
    assert.equal(fatorMensal("semana"), 4.33);
    assert.equal(fatorMensal("dia", 9), 7 * 4.33);
    assert.equal(fatorMensal("mes"), 1);
  });
});
