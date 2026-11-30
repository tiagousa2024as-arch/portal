import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { credenciaisValidas } from "./credenciais.ts";

describe("login: usuário e senha", () => {
  const env = { PORTAL_USER: "Tiago", PORTAL_PASSWORD: "s3nha-forte" };
  it("aceita usuário (sem diferença de maiúsculas) e senha certos", () => {
    assert.equal(credenciaisValidas(" tiago ", "s3nha-forte", env), true);
  });
  it("recusa usuário ou senha errados", () => {
    assert.equal(credenciaisValidas("outro", "s3nha-forte", env), false);
    assert.equal(credenciaisValidas("tiago", "s3nha", env), false);
    assert.equal(credenciaisValidas("tiago", "S3NHA-FORTE", env), false);
  });
  it("sem senha configurada, ninguém entra", () => {
    assert.equal(credenciaisValidas("tiago", "", {}), false);
  });
  it("sem usuário configurado, confere só a senha (transição)", () => {
    assert.equal(credenciaisValidas("qualquer", "s3nha-forte", { PORTAL_PASSWORD: "s3nha-forte" }), true);
  });
});
