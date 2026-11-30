// Impede que dados pessoais do Tiago (credores, valores reais) voltem ao código-fonte.
// Os termos ficam só como hash: nem este arquivo revela o que procura.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const PROIBIDOS = new Set<string>(["f45cc074bc2d577d","6959a925775864f6","8c585378513f5f7a","159db9649cbd41be","b1941815ed2d90f4","466ffedd3089e415","ba19d7a04b907f2e","0a1681f5c499b36d","da1b28e7b1ecfae5","068c9a6ac28afb36","35f9787510afd27a","3f4ad09e513370e6","446907be3149ad3b"]);
const PASTAS = ["app", "lib", "public", "tests", "scripts", "supabase"];
const EXT = /\.(ts|tsx|js|mjs|json|md|css|sql|html)$/;

function arquivos(dir: string): string[] {
  let out: string[] = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) out = out.concat(arquivos(p));
    else if (EXT.test(nome)) out.push(p);
  }
  return out;
}

const hash = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 16);

describe("privacidade do código", () => {
  it("nenhum credor ou valor pessoal aparece no código-fonte", () => {
    const achados: string[] = [];
    for (const pasta of PASTAS) {
      let lista: string[] = [];
      try { lista = arquivos(pasta); } catch { continue; }
      for (const f of lista) {
        const tokens = readFileSync(f, "utf8").toLowerCase().match(/[\p{L}\d][\p{L}\d.,]*[\p{L}\d]|[\p{L}\d]/gu) || [];
        for (const t of new Set(tokens)) if (PROIBIDOS.has(hash(t))) achados.push(f);
      }
    }
    assert.deepEqual([...new Set(achados)], [], "Dado pessoal no código. Coloque no estado salvo, não no fonte.");
  });
});
