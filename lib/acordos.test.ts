import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { completarDias, diaDoAcordo, lerDiasLegados } from "./acordos.ts";

describe("acordos: dia de vencimento", () => {
  it("lê a variável de ambiente sem diferenciar maiúsculas", () => {
    assert.deepEqual(lerDiasLegados("Credor Alfa:5, credor beta:25,ruim,x:40"), { "credor alfa": 5, "credor beta": 25 });
  });
  it("o campo dia do acordo vence o legado", () => {
    assert.equal(diaDoAcordo({ nome: "Credor Alfa", dia: 12 }, { "credor alfa": 5 }), 12);
    assert.equal(diaDoAcordo({ nome: "Credor Alfa" }, { "credor alfa": 5 }), 5);
    assert.equal(diaDoAcordo({ nome: "Sem dia" }, {}), null);
  });
  it("completa só quem não tem dia e não muda o resto", () => {
    const e = { cfg: {}, acordos: [{ nome: "Credor Alfa", valor: 10 }, { nome: "Credor Beta", dia: 3 }, { nome: "Outro" }] };
    const out = completarDias(e, { "credor alfa": 5, "credor beta": 25 });
    assert.deepEqual(out.acordos, [{ nome: "Credor Alfa", valor: 10, dia: 5 }, { nome: "Credor Beta", dia: 3 }, { nome: "Outro" }]);
    assert.equal(completarDias(e, {}), e);
  });
});
