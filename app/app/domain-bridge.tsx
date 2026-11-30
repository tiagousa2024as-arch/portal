"use client";
// Ponte para o app legado (public/portal.js): expõe o domínio tipado no navegador.
// Roda quando o módulo carrega, antes dos scripts "afterInteractive".
import * as dominio from "@/lib/domain";

declare global {
  interface Window {
    PGDomain?: typeof dominio;
  }
}

if (typeof window !== "undefined") window.PGDomain = dominio;

export default function DomainBridge() {
  return null;
}
