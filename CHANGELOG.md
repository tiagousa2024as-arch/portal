# Changelog

## 2.1.0 — 2026-11-29
- **Primeira configuração em pop-up** antes de entrar no app: a pessoa conta a vida financeira com as próprias palavras, a IA lê e preenche (renda, moeda, contas, dívidas, meta), o app calcula a cascata e mostra a prévia ao vivo; tudo editável antes de salvar.
- **Marcos surpresa:** só aparecem quando conquistados, com tela de Parabéns e confete (sem animação para quem prefere movimento reduzido).
- Insights do fundador ficam fora das contas de clientes até serem adaptados.

## 2.0.0 — 2026-11-29
- **Contas de clientes:** cadastro com e-mail e senha (scrypt), dados separados por pessoa, primeira configuração da cascata, exportar e apagar conta.
- **Página de vendas** em `/` com simulador da cascata, planos e lista de espera; portal em `/app`.
- **Login** com usuário e senha; limite de tentativas.
- **Núcleo de domínio** testado (`lib/domain`): dinheiro em centavos, cascata configurável, paridade com a v1.
- **Privacidade:** dados pessoais fora do código; cliente não vê tickers recomendados (você escolhe os ativos).
- **Segurança:** cabeçalhos (CSP, HSTS, frame-ancestors), cabeçalho de dono só definido pelo servidor.
- **iPhone/Android:** fontes próprias, ícones, manifest, acessibilidade AA.
- **Recursos do fundador/Pro:** Lastro, avisos no celular, cotações, fotos e briefings ficam fora das contas grátis.
