import type { Metadata } from "next";
import LegalShell from "../legal-shell";

export const metadata: Metadata = { title: "Política de Privacidade — Primeira Geração", robots: { index: false } };

export default function Privacidade() {
  return (
    <LegalShell titulo="Política de Privacidade" atualizado="29 de novembro de 2026">
      <h2>Quais dados coletamos</h2>
      <p>Na lista de espera: só o seu e-mail. Na conta: os valores e metas que você mesmo digita (pagamentos, caixas, dívidas, check-ins). Não pedimos senha do banco nem conectamos sua conta bancária.</p>
      <h2>Para que usamos</h2>
      <p>Para mostrar o seu plano, calcular a cascata e, se você ativar, enviar avisos. O e-mail da lista de espera serve só para o convite e novidades do lançamento.</p>
      <h2>Com quem compartilhamos</h2>
      <p>Com fornecedores que operam o serviço (hospedagem, banco de dados e, quando você usa o assistente, o provedor de IA), sempre o mínimo necessário. Não vendemos seus dados.</p>
      <h2>Medição de uso</h2>
      <p>Contamos eventos de uso sem dados pessoais (por exemplo, &quot;usou o simulador&quot;), sem e-mail, nome ou valores.</p>
      <h2>Seus direitos (LGPD)</h2>
      <p>Você pode pedir acesso, correção, exportação e exclusão dos seus dados. Na conta, exportar e apagar ficam em Ajustes.</p>
      <h2>Por quanto tempo guardamos</h2>
      <p>Enquanto sua conta existir. Ao apagar a conta, os dados são excluídos, salvo o que a lei obrigar a manter.</p>
      <h2>Controlador e contato</h2>
      <p>O controlador e o e-mail do encarregado serão informados nesta página antes do lançamento.</p>
    </LegalShell>
  );
}
