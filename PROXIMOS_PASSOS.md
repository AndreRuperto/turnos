# Próximos passos

26/12/2026. PR 3 (mapa no celular) e PR 4 (governador por município) com merge e conferidos no ar em https://1e2turnos.up.railway.app. A amostra do visual está em `design/amostra-boletim-de-urna`, sem PR e fora do site.

## Feito
- Lotes 1 (dados) e 2 (segurança) do plano `docs/planos/2026-12-26-correcoes-e-visual.md` entraram na `main` pelo PR 2 e estão no ar. A seção "Estado" do plano é anterior ao merge: vale este arquivo.
- `ADMIN_PASSWORD` e `SECRET` trocadas na Railway (projeto `turnos`, serviço `1turno`).
- **Lote 3, parte 1:**
  - Mapa (`public/mapa.html`): busca inteira, legenda em faixa entre o mapa e o resultado, rótulos sem sobreposição, vírgula nos percentuais, "Flávio" na legenda e nos detalhes. No celular a página agora rola.
  - Tokens (`docs/design/`): `tokens.json`, `tokens.escuro.json`, `tokens.css` e `DESIGN.md`, rota "Boletim de urna". Nenhuma página usa ainda.

- **Governador por município** (`fix/governador-por-municipio`): `mun_gov_geo.json` refeito dos boletins, com o nome de cada candidato; cor, detalhe, dica, busca e toque do mapa corrigidos; trava no `conferir_numeros.py`.

## Decisões
- Em 412 px, RN, PB, PE, AL, SE e DF mostram só a sigla com o mapa afastado. O valor está na lista e no toque. Em tela larga, os cinco do Nordeste vão para o mar, com valor.
- Vermelho e azul só para os candidatos; a ação fica no verde da tecla CONFIRMA.

## Não conferido
- Mapa em celular de verdade e no Safari (só Chromium, em 360, 412 e 1366 px).
- Tokens e fontes (Archivo, IBM Plex Mono) renderizados numa página.
- Login no painel com a senha nova (quem digita é o André).
- Se a Railway sobrescreve um `X-Real-IP` forjado.
- `scripts/seed_analytics.js` com a flag `--sim-apagar-tudo`.

## A fazer
- [ ] André: decidir a rota do visual (pendente), depois de ver `docs/design/amostra.html`. Avaliações de 26/12/2026:
  - Segunda opinião (visualização de dados): sem serifa, 88 px sem crescer até 128, cantos retos, botão em tinta.
  - Designer sênior da banca, pessoa avulsa: 6,25 proposta, não verificada, fora do histórico. Aprovaria com ressalvas; os mesmos quatro pontos, mas com 88 px também no celular e até 128 px em tela larga.
  - Pedido dela: resultado em duas linhas, marca própria, picote só entre os turnos.
  - As duas avaliaram antes de a amostra mostrar o botão ocre de hoje.
- [ ] Primeiro passo se aprovado: unificar `data-tema`/`data-theme`, depois aplicar só na página do 2º turno.
- [ ] Ligar os 9 polígonos sem dado aos municípios (mesmo problema em presidente e governador); outros 5 municípios não têm polígono.
- [ ] Lote 3, parte 2: aplicar os tokens nas páginas e o resto do lote no plano. Unificar `data-tema` (tokens) com `data-theme` (site).
- [ ] Mapa, achados fora do escopo da parte 1 (já existiam):
  - "Destaques" empilha 27 etiquetas, com as siglas dos estados por cima; no celular fica ilegível.
  - Foto do TSE que falha vira oval em vez de círculo.
  - Em 412 px o Acre fica fora da tela na abertura.
  - Menu do topo corta "2º turno" em 412 px e o logo claro mostra um "2" solto.
  - A ajuda da legenda diz que cor escura é vitória acima de 60%, mas na escala a cor fica mais viva com a margem.
- [ ] Lote 4: README, sobras, licença e privacidade.
- [ ] Pendências de dados: governador 1T de SE e RJ no `index.html`, 9 polígonos sem dado em `mun_geo.json`, países na seção do exterior, 2 votos em `docs/DADOS.md`.
- [ ] CSP completa e `npm test` no CI.

## Comandos
- `npm ci --ignore-scripts` (a pasta `node_modules` não vai para o Git)
- `npm test`
- `python scripts/conferir_numeros.py`
- `PORT=47317 node server.js` (a 4173 estava ocupada por outro programa)
- `node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md`
