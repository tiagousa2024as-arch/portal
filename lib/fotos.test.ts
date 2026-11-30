import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { caminhoFoto, podeLer } from "./fotos.ts";

const ANA = "u:123e4567-e89b-12d3-a456-426614174000";
const BIA = "u:99999999-e89b-12d3-a456-426614174000";

describe("fotos dos sonhos por dono", () => {
  it("fundador mantém o nome antigo; cliente usa a própria pasta", () => {
    assert.equal(caminhoFoto("tiago", "apto"), "apto.jpg");
    assert.equal(caminhoFoto(ANA, "carro"), "u/123e4567-e89b-12d3-a456-426614174000/carro.jpg");
    assert.equal(caminhoFoto(ANA, "../../x"), "u/123e4567-e89b-12d3-a456-426614174000/x.jpg");
    assert.equal(caminhoFoto(ANA, "///"), null);
    assert.equal(caminhoFoto("u:nao-e-uuid", "carro"), null);
  });
  it("ninguém vê a foto de outra pessoa", () => {
    const daAna = caminhoFoto(ANA, "carro")!;
    assert.equal(podeLer(ANA, daAna), true);
    assert.equal(podeLer(BIA, daAna), false);
    assert.equal(podeLer("tiago", daAna), false);
    assert.equal(podeLer("tiago", "apto.jpg"), true);
    assert.equal(podeLer(ANA, "apto.jpg"), false);
    assert.equal(podeLer(ANA, "u/123e4567-e89b-12d3-a456-426614174000/../x.jpg"), false);
  });
});
