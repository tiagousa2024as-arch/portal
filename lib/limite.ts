// Limite simples de tentativas por chave (IP, e-mail). Melhor esforço: cada instância conta a sua parte.
const mapa = new Map<string, number[]>();

export function estourou(chave: string, max: number, janelaMs: number): boolean {
  const agora = Date.now();
  const lista = (mapa.get(chave) || []).filter((t) => agora - t < janelaMs);
  lista.push(agora);
  mapa.set(chave, lista);
  if (mapa.size > 5000) for (const k of [...mapa.keys()].slice(0, 1000)) mapa.delete(k);
  return lista.length > max;
}

export function ipDe(req: Request): string {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
}
