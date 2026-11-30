import type { Metadata } from "next";
import LegalShell from "../legal-shell";

export const metadata: Metadata = { title: "Termos de Uso — Primeira Geração", robots: { index: false } };

export default function Termos() {
  return (
    <LegalShell titulo="Termos de Uso" atualizado="29 de novembro de 2026">
      <h2>1. O que é a Primeira Geração</h2>
      <p>Uma ferramenta de organização e educação financeira. Ela ajuda você a dividir cada pagamento em caixas, na ordem que você define, e a acompanhar seus hábitos.</p>
      <h2>2. Não é recomendação de investimento</h2>
      <p>A Primeira Geração não recomenda a compra ou a venda de nenhum ativo e não presta consultoria de valores mobiliários. As classes de investimento e os percentuais são escolhidos por você. Decisões de investimento são suas.</p>
      <h2>3. Sua conta</h2>
      <p>Você é responsável pelos dados que informa e por manter seu acesso seguro. Você pode exportar e apagar seus dados a qualquer momento.</p>
      <h2>4. Assistente de IA</h2>
      <p>O assistente explica o seu próprio plano com os números calculados pelo sistema. Ele pode errar no texto; os números do sistema são a referência.</p>
      <h2>5. Planos e pagamento</h2>
      <p>Haverá um plano grátis e um plano pago. Preços, cobrança e cancelamento serão informados antes de qualquer cobrança.</p>
      <h2>6. Contato</h2>
      <p>Dúvidas sobre estes termos: pelo e-mail que será informado nesta página antes do lançamento.</p>
    </LegalShell>
  );
}
