import Link from "next/link";
import "./landing.css";

export default function LegalShell({ titulo, atualizado, children }: { titulo: string; atualizado: string; children: React.ReactNode }) {
  return (
    <div className="lp">
      <header className="lp-top">
        <Link href="/" className="lp-logo">← Primeira Geração</Link>
      </header>
      <main className="lp-legal">
        <p className="lp-rascunho">Rascunho para revisão jurídica. Ainda não é a versão final.</p>
        <h1>{titulo}</h1>
        <p>Atualizado em {atualizado}.</p>
        {children}
      </main>
    </div>
  );
}
