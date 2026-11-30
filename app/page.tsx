import type { Metadata } from "next";
import Link from "next/link";
import Simulador from "./simulador";
import ListaEspera from "./lista-espera";
import VistaLanding from "./vista-landing";
import "./landing.css";

export const metadata: Metadata = {
  title: "Primeira Geração — cada pagamento vira patrimônio",
  description:
    "O sistema semanal para quem está construindo o primeiro patrimônio da família. Você diz quanto recebeu; a cascata mostra para onde vai cada real ou dólar, em ordem.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Primeira Geração — cada pagamento vira patrimônio",
    description: "Você diz quanto recebeu. A cascata mostra para onde vai cada real ou dólar, em ordem.",
    type: "website",
    locale: "pt_BR",
  },
};

const PASSOS = [
  ["Diga quanto chegou", "Semana boa ou fraca, em dólar ou em real. Leva dez segundos."],
  ["Siga a cascata", "Contas, dívidas, reserva, sonho e investimentos, nesta ordem. Uma caixa enche antes da próxima."],
  ["Faça o check-in", "Seis perguntas no sábado. O sistema celebra a disciplina, não a sorte do mercado."],
] as const;

const PARA_QUEM = [
  ["Quem ganha por semana ou por diária", "Renda que muda toda semana pede um plano que se ajusta toda semana."],
  ["Brasileiros que vivem fora", "Ganha em dólar, paga aluguel lá e constrói patrimônio em reais aqui. Duas moedas, um plano."],
  ["A primeira geração da família", "Ninguém te ensinou a montar patrimônio. Aqui o passo a passo está pronto."],
] as const;

const FAQ = [
  ["Preciso conectar minha conta do banco?", "Não. Você informa quanto recebeu e marca o que transferiu. Seus dados bancários ficam com o seu banco."],
  ["Vocês dizem em qual ação investir?", "Não. A Primeira Geração organiza e ensina. A divisão entre as classes de investimento é você quem define; não fazemos recomendação de compra de nenhum ativo."],
  ["Funciona no iPhone?", "Sim. Abra no Safari e toque em Compartilhar → Adicionar à Tela de Início. Ele abre como um app."],
  ["E se numa semana eu não receber nada?", "A cascata continua de onde parou. Semana fraca não quebra o plano nem a sua sequência de check-ins."],
  ["Quanto custa?", "O plano Grátis é grátis para sempre: crie a conta e comece hoje. O plano Pro, com o mentor de IA e duas moedas, terá preço de lançamento para quem estiver na lista de espera."],
] as const;

export default function Landing() {
  return (
    <div className="lp">
      <VistaLanding />
      <header className="lp-top">
        <Link href="/" className="lp-logo" aria-label="Primeira Geração, início">
          <span aria-hidden="true" className="lp-mark">
            <i />
            <i />
            <i />
          </span>
          Primeira Geração
        </Link>
        <nav aria-label="Site">
          <a href="#como-funciona">Como funciona</a>
          <a href="#planos">Planos</a>
          <Link href="/login" className="lp-entrar">
            Entrar
          </Link>
        </nav>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-txt">
            <p className="lp-kicker">Para quem está construindo o primeiro patrimônio da família</p>
            <h1>Cada pagamento vira patrimônio.</h1>
            <p className="lp-lead">
              Você diz quanto recebeu. A cascata mostra para onde vai cada real ou dólar, em ordem: contas, dívidas, reserva, sonho e investimentos.
              Uma pedra de cada vez.
            </p>
            <div className="lp-hero-cta">
              <Link href="/cadastro" className="lp-btn">Criar conta grátis</Link>
              <a href="#simulador" className="lp-btn lp-btn-ghost">Testar a cascata</a>
            </div>
          </div>
          <div id="simulador" className="lp-hero-sim">
            <Simulador />
          </div>
        </section>

        <section id="como-funciona" className="lp-sec">
          <h2>Três passos, todo sábado</h2>
          <ol className="lp-steps">
            {PASSOS.map(([t, d], i) => (
              <li key={t}>
                <span className="lp-step-n" aria-hidden="true">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="lp-sec lp-sec-alt">
          <h2>Feito para quem começa do zero</h2>
          <div className="lp-cards">
            {PARA_QUEM.map(([t, d]) => (
              <article key={t} className="lp-card">
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="lp-sec lp-quote">
          <h2>Disciplina é o que conta</h2>
          <p>
            O mercado sobe e desce sem pedir a sua opinião. Aparecer no sábado, seguir a ordem da cascata e não vender no susto, isso depende de você.
            É isso que a Primeira Geração acompanha e celebra: sequência de check-ins, marcos de reserva e de patrimônio, e um mentor de IA que
            lê a sua semana sem inventar números.
          </p>
        </section>

        <section id="planos" className="lp-sec">
          <h2>Planos</h2>
          <div className="lp-plans">
            <article className="lp-plan">
              <h3>Grátis</h3>
              <p className="lp-price">R$ 0</p>
              <ul>
                <li>1 cascata</li>
                <li>Até 3 metas</li>
                <li>Check-in semanal e sequência</li>
                <li>Uma moeda</li>
              </ul>
              <Link href="/cadastro" className="lp-btn">Começar grátis</Link>
            </article>
            <article className="lp-plan lp-plan-pro">
              <h3>Pro</h3>
              <p className="lp-price">Preço de lançamento</p>
              <p className="lp-note">Para quem entrar pela lista de espera.</p>
              <ul>
                <li>Metas ilimitadas</li>
                <li>Duas moedas, com o histórico do câmbio</li>
                <li>Lastro, o mentor de IA</li>
                <li>Relatórios e exportação dos seus dados</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="lp-sec lp-sec-alt">
          <h2>Perguntas frequentes</h2>
          <div className="lp-faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="lista" className="lp-sec lp-final">
          <h2>Quer o plano Pro primeiro?</h2>
          <p>Deixe seu e-mail e receba o convite do Pro com preço de lançamento.</p>
          <ListaEspera />
        </section>
      </main>

      <footer className="lp-foot">
        <p>© {new Date().getFullYear()} Primeira Geração</p>
        <nav aria-label="Legal">
          <Link href="/termos">Termos de Uso</Link>
          <Link href="/privacidade">Privacidade</Link>
        </nav>
        <p className="lp-disc">A Primeira Geração é uma ferramenta de organização e educação financeira. Não é recomendação de investimento.</p>
      </footer>
    </div>
  );
}
