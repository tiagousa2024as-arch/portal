import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { conferirHash, gerarHash, normalizarEmail } from "./contas.ts";

describe("senhas das contas (scrypt)", () => {
  it("gera hash com sal e confere só a senha certa", async () => {
    const h = await gerarHash("senha-forte-123");
    assert.match(h, /^scrypt\$16384\$8\$1\$/);
    assert.notEqual(h, await gerarHash("senha-forte-123")); // sal diferente
    assert.equal(await conferirHash("senha-forte-123", h), true);
    assert.equal(await conferirHash("senha-forte-124", h), false);
    assert.equal(await conferirHash("x", "lixo"), false);
  });
  it("normaliza e-mail", () => {
    assert.equal(normalizarEmail("  Ana@Exemplo.COM "), "ana@exemplo.com");
  });
});
