// Carrega as funções de dinheiro do portal v1 (public/portal.js) direto do código-fonte,
// para os testes compararem o domínio novo com o comportamento antigo.
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../public/portal.js", import.meta.url), "utf8");

function funcao(nome: string): string {
  const i = SRC.indexOf("function " + nome + "(");
  if (i < 0) throw new Error("função não encontrada no portal.js: " + nome);
  let j = SRC.indexOf("{", i), prof = 0;
  for (; j < SRC.length; j++) {
    if (SRC[j] === "{") prof++;
    else if (SRC[j] === "}" && --prof === 0) break;
  }
  return SRC.slice(i, j + 1);
}

function linha(prefixo: string): string {
  const i = SRC.indexOf(prefixo);
  if (i < 0) throw new Error("linha não encontrada: " + prefixo);
  return SRC.slice(i, SRC.indexOf("\n", i));
}

export type Legado = {
  semana: (d: Date) => { alloc: Record<string, number>; rec: number; cyc: { idx: number } };
  cycleOf: (d: Date) => { idx: number; sats: Date[]; mes: string };
  fase: () => [string, string];
  streaks: () => { atual: number; melhor: number; total: number };
  arcaAlloc: () => number[];
};

export function carregarLegado(S: unknown, hoje?: Date): Legado {
  const corpo = [
    linha("var num=function"),
    "var view={};",
    linha("var ORDER="),
    ...["pad", "ymd", "parse", "addDays", "DIA", "satOnOrBefore", "diasAte5", "isRent", "cycleOf", "acordosNo", "metas", "waterfall", "semanaV1", "fase", "streaks", "arcaTotal", "arcaAlloc"].map(funcao),
    "return {semana:semanaV1, cycleOf:cycleOf, fase:fase, streaks:streaks, arcaAlloc:arcaAlloc};",
  ].join("\n");
  const stubs = "function FUND(){return true} function META(){return \"Meta\"}\n";
  const hojeFn = stubs + "function today(){var t=" + (hoje ? "new Date(" + hoje.getTime() + ")" : "new Date()") + ";return new Date(t.getFullYear(),t.getMonth(),t.getDate())}";
  return new Function("S", hojeFn + "\n" + corpo)(S) as Legado;
}
