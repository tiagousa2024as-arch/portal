import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { segredoSessao } from "./session.ts";

describe("segredo da sessão", () => {
  it("usa SESSION_SECRET quando existe", async () => {
    assert.equal(await segredoSessao({ SESSION_SECRET: "x".repeat(20), SUPABASE_JWT_SECRET: "y".repeat(40) }), "x".repeat(20));
  });
  it("sem SESSION_SECRET, deriva de outro segredo do servidor, diferente dele e estável", async () => {
    const base = "segredo-do-supabase-bem-longo-123";
    const a = await segredoSessao({ SUPABASE_JWT_SECRET: base });
    assert.notEqual(a, base);
    assert.equal(a, await segredoSessao({ SUPABASE_JWT_SECRET: base }));
    assert.equal(a.length, 64);
  });
  it("sem nenhum segredo, recusa", async () => {
    await assert.rejects(segredoSessao({}));
  });
});
