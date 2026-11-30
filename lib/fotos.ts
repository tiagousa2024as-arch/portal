// Fotos dos sonhos: cada dono tem a sua pasta. O fundador mantém os nomes antigos (sem pasta).
import { FUNDADOR } from "./session.ts";

const ID = /^[a-zA-Z0-9_-]{1,80}$/;
const UUID = /^[0-9a-fA-F-]{36}$/;
const CAMINHO = /^(?:u\/([0-9a-fA-F-]{36})\/)?[a-zA-Z0-9_-]{1,80}\.jpg$/;

/** Caminho onde a foto do dono é guardada, ou null se o id for inválido. */
export function caminhoFoto(dono: string, id: string): string | null {
  const limpo = String(id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
  if (!ID.test(limpo)) return null;
  if (dono === FUNDADOR) return limpo + ".jpg";
  const uid = dono.startsWith("u:") ? dono.slice(2) : "";
  if (!UUID.test(uid)) return null;
  return `u/${uid}/${limpo}.jpg`;
}

/** Só o dono vê a própria foto. */
export function podeLer(dono: string, caminho: string): boolean {
  const m = CAMINHO.exec(caminho);
  if (!m) return false;
  if (dono === FUNDADOR) return !m[1];
  return !!m[1] && dono === "u:" + m[1];
}
