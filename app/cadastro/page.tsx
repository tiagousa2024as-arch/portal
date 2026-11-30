import type { Metadata } from "next";
import Link from "next/link";
import "../landing.css";

export const metadata: Metadata = { title: "Criar conta — Primeira Geração", robots: { index: false } };

const ERROS: Record<string, string> = {
  nome: "Diga como podemos te chamar.",
  email: "Confira o e-mail digitado.",
  senha: "A senha precisa ter pelo menos 8 caracteres.",
  aceite: "Para criar a conta, aceite os Termos e a Política de Privacidade.",
  existe: "Já existe uma conta com esse e-mail. Entre com ele na página de login.",
  limite: "Muitas tentativas. Espere um pouco e tente de novo.",
  fechado: "As contas novas estão fechadas no momento. Entre na lista de espera.",
  indisponivel: "As contas ainda não estão disponíveis. Entre na lista de espera.",
  falha: "Não deu para criar a conta agora. Tente de novo em instantes.",
};

export default async function Cadastro({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const msg = erro ? ERROS[erro] || ERROS.falha : null;
  return (
    <div className="lp">
      <header className="lp-top">
        <Link href="/" className="lp-logo">← Primeira Geração</Link>
        <nav aria-label="Conta"><Link href="/login" className="lp-entrar">Entrar</Link></nav>
      </header>
      <main className="lp-legal lp-auth">
        <h1>Crie sua conta grátis</h1>
        <p>Monte a sua cascata em dois minutos. Sem cartão e sem conectar banco.</p>
        <form method="POST" action="/api/conta/cadastro" className="lp-auth-form">
          <label className="lp-field">
            <span>Como podemos te chamar?</span>
            <input name="nome" autoComplete="given-name" required maxLength={80} />
          </label>
          <label className="lp-field">
            <span>E-mail</span>
            <input name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" required />
          </label>
          <label className="lp-field">
            <span>Senha (mínimo 8 caracteres)</span>
            <input name="senha" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <input className="lp-hp" type="text" name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label className="lp-check">
            <input type="checkbox" name="aceite" required />
            <span>Li e aceito os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.</span>
          </label>
          {msg && <p className="lp-erro" role="alert">{msg}</p>}
          <button type="submit" className="lp-btn">Criar conta</button>
          <p className="lp-note">Já tem conta? <Link href="/login">Entrar</Link></p>
        </form>
      </main>
    </div>
  );
}
