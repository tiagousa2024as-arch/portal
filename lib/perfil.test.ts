import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { perfilDe, rotaPermitida, donoDaRequisicao, CABECALHO_DONO } from "./perfil.ts";
import { createToken, lerSessao } from "./session.ts";

describe("perfil e acesso", () => {
  const fundador = perfilDe("tiago"), cliente = perfilDe("u:123e4567-e89b-12d3-a456-426614174000");
  it("fundador acessa tudo; cliente não usa IA, avisos nem cotações; fotos liberadas", () => {
    assert.equal(fundador.fundador, true);
    for (const r of ["/api/ai", "/api/memoria/extrair", "/api/push", "/api/quotes", "/design"]) {
      assert.equal(rotaPermitida(r, fundador), true);
      assert.equal(rotaPermitida(r, cliente), false, r);
    }
    for (const r of ["/app", "/api/state", "/api/insights", "/api/conta", "/api/conta/apagar", "/api/aimais", "/api/upload", "/api/imagem"]) assert.equal(rotaPermitida(r, cliente), true, r);
  });
  it("dono do cabeçalho só aceita formato válido", () => {
    const req = (v: string) => new Request("http://x/", { headers: { [CABECALHO_DONO]: v } });
    assert.equal(donoDaRequisicao(req("u:abc-1")), "u:abc-1");
    assert.equal(donoDaRequisicao(req("tiago")), "tiago");
    assert.equal(donoDaRequisicao(req("../etc")), null);
  });
});

describe("sessão com dono", () => {
  process.env.SESSION_SECRET = "segredo-de-teste-bem-comprido-123";
  it("o token devolve o dono certo e recusa adulteração", async () => {
    const t = await createToken("u:abc");
    assert.equal(await lerSessao(t), "u:abc");
    assert.equal(await lerSessao(t.replace("u:abc", "tiago")), null);
    assert.equal(await lerSessao(await createToken()), "tiago");
    await assert.rejects(createToken("a.b"));
  });
  it("tokens antigos do fundador (tiago.exp.sig) continuam valendo", async () => {
    const t = await createToken("tiago");
    assert.match(t, /^tiago\.\d+\.[0-9a-f]{64}$/);
  });
});
