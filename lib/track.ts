// Eventos do funil, sem dado pessoal (nada de e-mail, valor ou nome).
// Vão para window.dataLayer e, se configurado, para o Plausible.
export type Evento = "landing_view" | "simulator_used" | "demo_opened" | "waitlist_joined" | "cta_clicked";

type Janela = Window & { dataLayer?: unknown[]; plausible?: (e: string, o?: { props?: Record<string, string> }) => void };

export function track(evento: Evento, props: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  const w = window as Janela;
  try {
    (w.dataLayer = w.dataLayer || []).push({ event: evento, ...props });
    w.plausible?.(evento, { props });
  } catch {
    /* analytics nunca quebra a página */
  }
}
