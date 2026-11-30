import { promises as fs } from "fs";
import path from "path";

const dir = path.join(process.cwd(), "data", "sonhos");

export function safePhotoName(id: string) {
  const clean = String(id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
  if (!clean) return null;
  return `${clean}.jpg`;
}

export async function writeLocalPhoto(name: string, buf: Uint8Array) {
  const destino = path.join(dir, name);
  if (!destino.startsWith(dir + path.sep)) throw new Error("caminho inválido");
  await fs.mkdir(path.dirname(destino), { recursive: true });
  await fs.writeFile(destino, buf);
}

export async function readLocalPhoto(name: string) {
  const origem = path.join(dir, name);
  if (!origem.startsWith(dir + path.sep)) return null;
  try {
    return await fs.readFile(origem);
  } catch {
    return null;
  }
}
