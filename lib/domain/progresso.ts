// Fases e sequência de check-ins: recompensam comportamento, não mercado.
import { parse } from "./calendario.ts";

export type Fase = { numero: 1 | 2 | 3; nome: string; frase: string };

export function fase(s: { lance: number; reserva: number; apto: number }, C: { lanceMeta: number; reservaMeta: number; aptoMeta: number }): Fase {
  const lanceOk = s.lance >= C.lanceMeta;
  const resOk = C.reservaMeta > 0 && s.reserva >= C.reservaMeta;
  if (C.aptoMeta > 0 && s.apto >= C.aptoMeta) return { numero: 3, nome: "Fase 3: Liberdade", frase: "Apartamento conquistado. ARCA é o motor." };
  if (lanceOk && resOk) return { numero: 2, nome: "Fase 2: Crescimento", frase: "Hora de abastecer a caixinha Apartamento." };
  return { numero: 1, nome: "Fase 1: Construção", frase: lanceOk ? "Lance completo. Enchendo a reserva." : "Construindo o lance e a reserva." };
}

export type Sequencia = { atual: number; melhor: number; total: number; ultima: string | null };

/** Sequência de sábados seguidos com check-in. `referencia` = o sábado de hoje ou o anterior. */
export function sequencia(datas: string[], referencia: Date): Sequencia {
  const ds = [...new Set(datas)].sort();
  if (!ds.length) return { atual: 0, melhor: 0, total: 0, ultima: null };
  let melhor = 1, cur = 1;
  for (let i = 1; i < ds.length; i++) {
    const g = Math.round((parse(ds[i]).getTime() - parse(ds[i - 1]).getTime()) / 864e5);
    cur = g === 7 ? cur + 1 : 1;
    if (cur > melhor) melhor = cur;
  }
  const ultima = ds[ds.length - 1];
  const atual = (referencia.getTime() - parse(ultima).getTime()) / 864e5 > 7 ? 0 : cur;
  return { atual, melhor, total: ds.length, ultima };
}
