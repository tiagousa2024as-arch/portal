# Inventário de funções — contrato de regressão da v2

Toda função abaixo precisa continuar funcionando na v2 (ou ser trocada de propósito, com o motivo anotado aqui). Status na auditoria: **funciona** = coberto por teste ou pelo build; **manual** = conferir no celular.

| Aba | Função | Ações (`data-act`) | Status |
|---|---|---|---|
| Início | Resumo da semana, fase, sequência, insights do motor, briefing do sábado, versículo da semana, mural dos sonhos, linha do tempo, estante de livros, "Quero comprar…" (preço em horas e atraso da meta), comando por voz/texto do Lastro | `insight-meta` `mural-abrir/fechar` `linha-abrir/fechar` `estante-abrir/fechar` `desejo-*` `cmd-voz` `cmd-enviar` `cmd-parar` `cmd-confirma` `cmd-cancela` `lembrete-perm` `lembrete-conf` | insights/briefing/comando: funciona (testes) · resto: manual |
| Sábado | Sábado do aluguel vs. cascata 1–3 e bônus, valor recebido, plano em ordem (consórcio → acordos → lance → reserva → ARCA), executar e desfazer, metas do ciclo, FII do mês | `exec` `undo` | manual (fase 02 cria testes de paridade) |
| Check-in | 6 perguntas, check-in por voz, salvar, sequência e marcos | `saveci` `voz-iniciar` `voz-parar` `voz-enviar` | voz: funciona (rota) · resto: manual |
| ARCA | 25% por letra, aporte na letra mais abaixo, "Comprei tudo", banda 15–35% | `comprei` `compra` `venda` `div` | manual |
| Mercado | Posições, preço médio, cotações (brapi), registrar compra/venda, usar valores de mercado na ARCA, bolsa (notícias/explicação) | `quotes` `merc-novo` `ativo-add` `ativo-tirar` `bolsa-add` `bolsa-mais` `usemeta` | brapi/bolsa: funciona (testes) |
| Assistente IA | Lastro com streaming, parar, propostas com confirmar/cancelar | `aistop` `ai-confirma` `ai-cancela` | agente: funciona (testes + eval) |
| Negócios | Lista de negócios e movimentos | `addneg` `addmov` | manual |
| Futuro | Sonhos com foto, meta, mais/menos, simulador "e se", cenários | `sonho-add` `sonho-del` `sonho-mais` `sonho-menos` `se-salvar` `tl-add` `tl-del` `tl-print` | manual |
| Caixinhas | Histórico, conferência com o app do banco, ajustes, outras contas | `cx-*` | manual |
| Ajustes | Configurações do plano, versículo, tema, acordos (agora com **dia** do vencimento), saldos, avisos no celular, memória do Lastro (ver, editar, apagar), uso do Lastro, exportar JSON e Excel, sincronizar, livros | `addac` `aviso-toggle` `push-ativar` `push-parar` `sab-toggle` `mem-*` `export` `excel` `sync` `livro-*` | memória/avisos: funciona (testes) · resto: manual |
| Servidor | Cron de sábado (briefing), cron de avisos (push), cotações, upload de imagem | — | funciona (testes de `briefing`, `avisos`) |
