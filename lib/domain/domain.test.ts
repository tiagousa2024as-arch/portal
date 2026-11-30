import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { centavos, dividir, converter, formatar } from "./money.ts";
import { despejar, planoIncremental } from "./cascata.ts";
import { alocarAporte } from "./alocacao.ts";
import { sequencia, fase } from "./progresso.ts";

describe("money", () => {
  it("converte para centavos sem erro binário", () => {
    assert.equal(centavos(1.005), 101);
    assert.equal(centavos("1.234,56"), 123456);
    assert.equal(centavos(-2.5), -250);
    assert.equal(centavos("abc"), 0);
    assert.equal(centavos(0.1 + 0.2), 30);
  });
  it("divide sem perder centavo", () => {
    assert.deepEqual(dividir(100, [1, 1, 1]), [34, 33, 33]);
    assert.deepEqual(dividir(1, [0, 0]), [1, 0]);
    for (let t = 0; t < 500; t += 7) {
      const p = dividir(t, [3, 0, 1.5, 2]);
      assert.equal(p.reduce((a, b) => a + b, 0), t);
      assert.ok(p.every((x) => x >= 0));
    }
  });
  it("guarda a taxa na conversão e formata por moeda", () => {
    const c = converter(10000, "USD", "BRL", 5.4321, "2026-11-28T12:00:00Z");
    assert.equal(c.destino, 54321);
    assert.equal(c.taxa, 5.4321);
    assert.throws(() => converter(1, "USD", "BRL", 0));
    assert.match(formatar(123456), /1\.234,56/);
    assert.match(formatar(123456, "USD"), /\$1,234\.56/);
  });
});

describe("cascata", () => {
  const c = { passos: [{ id: "a", nome: "A", alvo: 100 }, { id: "b", nome: "B", alvo: 50 }], transbordo: "b" };
  it("enche em ordem e manda a sobra para o transbordo", () => {
    assert.deepEqual(despejar(120, c), { a: 100, b: 20 });
    assert.deepEqual(despejar(200, c), { a: 100, b: 100 });
    assert.deepEqual(despejar(-5, c), { a: 0, b: 0 });
  });
  it("o plano incremental soma exatamente o que chegou", () => {
    for (let antes = 0; antes < 300; antes += 13)
      for (let rec = 0; rec < 300; rec += 17) {
        const p = planoIncremental(antes, rec, c);
        assert.equal(Object.values(p).reduce((x, y) => x + y, 0), rec);
      }
  });
});

describe("alocação ARCA", () => {
  it("o aporte vai para a letra mais abaixo e soma o aporte", () => {
    const r = alocarAporte(1000, [{ id: "A", saldo: 0, peso: 1 }, { id: "R", saldo: 1000, peso: 1 }, { id: "C", saldo: 1000, peso: 1 }, { id: "I", saldo: 1000, peso: 1 }]);
    assert.deepEqual(r, { A: 1000, R: 0, C: 0, I: 0 });
    const igual = alocarAporte(401, [{ id: "A", saldo: 0, peso: 1 }, { id: "R", saldo: 0, peso: 1 }, { id: "C", saldo: 0, peso: 1 }, { id: "I", saldo: 0, peso: 1 }]);
    assert.equal(Object.values(igual).reduce((a, b) => a + b, 0), 401);
  });
});

describe("progresso", () => {
  it("sequência de sábados seguidos", () => {
    const s = sequencia(["2026-10-03", "2026-10-10", "2026-10-17", "2026-10-31"], new Date(2026, 9, 31));
    assert.deepEqual(s, { atual: 1, melhor: 3, total: 4, ultima: "2026-10-31" });
    assert.equal(sequencia(["2026-10-03"], new Date(2026, 9, 24)).atual, 0);
  });
  it("meta zero do apartamento não é Liberdade", () => {
    assert.equal(fase({ lance: 0, reserva: 0, apto: 0 }, { lanceMeta: 0, reservaMeta: 0, aptoMeta: 0 }).numero, 1);
  });
});
