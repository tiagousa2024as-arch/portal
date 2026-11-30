import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { permitidos, soNumerosPermitidos } from "./numeros-permitidos.ts";

describe("trava de números da IA", () => {
  const ok = permitidos({ valor: 1500, horas: 37.5, atraso: 45, meta: { reserva: 3000 } });
  it("aceita números dos fatos em vários formatos e os da regra dos 30 dias", () => {
    assert.equal(soNumerosPermitidos("Custa R$ 1.500,00, cerca de 37,5 horas e atrasa 45 dias. Espere 30 dias.", ok), true);
    assert.equal(soNumerosPermitidos("Sua reserva de 3.000 vem primeiro.", ok), true);
  });
  it("recusa número inventado", () => {
    assert.equal(soNumerosPermitidos("Isso rende 12% ao ano.", ok), false);
    assert.equal(soNumerosPermitidos("Em 5 anos vira R$ 9.999.", ok), false);
    assert.equal(soNumerosPermitidos("Parcele em 48 vezes.", ok), false);
  });
});
