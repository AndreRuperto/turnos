# Próximos passos

26/12/2026. PR 3 (mapa no celular) e PR 4 (governador por município) com merge e conferidos no ar em https://1e2turnos.up.railway.app. PR 5 (visual "Boletim de urna", só na página do 2º turno) com merge e conferido no ar. PR 6 (fotos guardadas no site) com merge e conferido no ar. PR 7 (análise com o exterior) com merge e conferido no ar.

## Feito
- Lotes 1 (dados) e 2 (segurança) do plano `docs/planos/2026-12-26-correcoes-e-visual.md` entraram na `main` pelo PR 2 e estão no ar. A seção "Estado" do plano é anterior ao merge: vale este arquivo.
- `ADMIN_PASSWORD` e `SECRET` trocadas na Railway (projeto `turnos`, serviço `turnos`, que se chamava `1turno` até 26/12/2026).
- **Lote 3, parte 1:**
  - Mapa (`public/mapa.html`): busca inteira, legenda em faixa entre o mapa e o resultado, rótulos sem sobreposição, vírgula nos percentuais, "Flávio" na legenda e nos detalhes. No celular a página agora rola.
  - Tokens (`docs/design/`): `tokens.json`, `tokens.escuro.json`, `tokens.css` e `DESIGN.md`, rota "Boletim de urna". As cinco páginas usam.
- **Fotos no próprio site** (`feat/fotos-locais`): 879 fotos dos pacotes oficiais do TSE em `public/assets/fotos`, com `scripts/fotos.py` e teste. Antes cada página pedia as fotos ao DivulgaCand, que recusa excesso de acessos (403).
- **Visual no 2º turno** (PR 5): `public/css/boletim.css` e `public/css/tokens.css` (gerado por `scripts/tokens_site.js`, com teste). Resultado em até 88 px antes do texto, letra sem serifa, cantos retos, botão em tinta.

- **Governador por município** (`fix/governador-por-municipio`): `mun_gov_geo.json` refeito dos boletins, com o nome de cada candidato; cor, detalhe, dica, busca e toque do mapa corrigidos; trava no `conferir_numeros.py`.
- **Análise com o exterior** (`fix/analise-exterior`): `turnos_data.json` ganhou a chave `exterior` e a página soma isso, com linha "Exterior" nas tabelas; os totais batem com os do 2º turno. A transferência virou estimativa, com os intervalos vindos do JSON. Lula no 1º turno corrigido para 53.879.536 no perfil. Travas: `tests/analise.test.js` e `conferir_numeros.py`.

- **Visual nas cinco páginas** (`fix/boletim-base`): mesmo menu, marca, identificação de cada trecho e ajuda; gráfico das pesquisas lido por mouse, toque e teclado; linhas do mapa por teclado; botão de tema do mapa, que não funcionava, consertado. `scripts/testar_tela.py` confere as cinco em 320, 412 e 1366 px, claro e escuro, e roda no CI.

## Decisões
- O exterior fica fora de `pres_1t` e `pres_2t`, porque o mapa e o conferidor contam 27 UFs ali. Só a análise soma os dois.
- Em tela estreita, os estados sem espaço mostram só a sigla com o mapa afastado (em 412 px: CE, RN, PB, PE, AL, SE, PI, GO, DF, SP e SC). O valor está na lista e no toque. Em tela larga, os cinco do Nordeste vão para o mar, com valor.
- Vermelho e azul só para os candidatos; a ação fica em tinta (preto; claro no tema escuro). O verde é só do "Conferido". Decisão do André em 26/12/2026: aplicar só na página do 2º turno.
- Parágrafo sem limite de caracteres por linha: vai até a borda da coluna (914 px em tela larga, cerca de 100 a 120 caracteres). Decisão do André em 01/01/2027. Mudou token, mapa ou modelo da amostra: rodar `python docs/design/gerar_amostra.py`, senão o `npm test` falha.

## Não conferido
- Lote 5 (ondas 1, 2 e 3): Safari, Firefox, celular de verdade, leitor de tela, painel com banco de verdade e a prévia do link em redes sociais.
- Mapa em celular de verdade e no Safari (só Chromium, em 360, 412 e 1366 px).
- As cinco páginas com o visual novo em celular de verdade, leitor de tela, Firefox e Safari (só Chromium, em 320, 412 e 1366 px, claro e escuro).
- Login no painel com a senha nova (quem digita é o André).
- Se a Railway sobrescreve um `X-Real-IP` forjado.
- `scripts/seed_analytics.js` com a flag `--sim-apagar-tudo`.

## A fazer
- [x] Visual nas cinco páginas: PR 8 com merge e conferido no ar em 26/12/2026. Banca, 2ª rodada: 7,04, sem bloqueio (só avaliou a página do 2º turno).
- [x] Textos da linha do tempo e 2º turno nas 14 fichas: PR 9 com merge e conferido no ar em 26/12/2026.
- [x] Nota do RJ na ficha de Eduardo Paes: PR 10 com merge e conferido no ar em 26/12/2026.
- [x] Mapa: destaques com lista completa e Brasil inteiro no celular. PR 11 com merge e conferido no ar em 26/12/2026.
- [x] Contorno que sobrava ao trocar de destaque: PR 12 com merge e conferido no ar em 26/12/2026.
- [x] Recomendações da banca que ficaram (linhas de boletim, "Virou" com ícone e palavra, vencedor sem depender de cor, `th` de linha e `caption`, iniciais quando a foto falha, teste sem JSON): lote 5, ondas 1 (PR 21) e 2 (PR 22).
- [x] Cores dos partidos em `tokens.json`: os tokens entraram na onda 1 (PR 21) e as páginas passaram a usar na onda 2 (PR 22).
- [x] Legenda do mapa (ajuda e cor de "Marginal"): PR 15 com merge e conferido no ar em 26/12/2026.
- [x] Governador no 1º turno: PR 14 com merge e conferido no ar em 26/12/2026.
- [x] Municípios: PR 13 com merge e conferido no ar em 26/12/2026. Os 5.571 municípios têm contorno e resultado: 9 polígonos ligados aos dados e 5 contornos novos do IBGE.
- [x] Resto do lote 3 (componentes, busca e imagem de compartilhamento, acessibilidade): lote 5, ondas 1 (PR 21) e 2 (PR 22).
- [x] Lote 4 (README, sobras, licença MIT, privacidade e retenção de 90 dias): PR 16 com merge e conferido no ar em 26/12/2026. O servidor apaga visitas com mais de 90 dias ao subir e de hora em hora.
- [x] Título do 1º turno e rodapés com o nome atual: PR 17 com merge e conferido no ar em 26/12/2026.
- [x] Exterior por país (Portugal e América Latina corrigidos, países conferidos com os boletins): PR 18 com merge e conferido no ar em 26/12/2026.
- [x] Governadores, 2022, abstenção desde 2006 e pesquisas da página do 2º turno conferidos com fontes (`fix/numeros-2t-fontes`): PR 19 com merge e conferido no ar em 26/12/2026. Referências em `scripts/referencias_2t.json`.
- [ ] Senado, pesquisas e cidades que mais mudaram (`fix/senado-e-pesquisas`): percentuais dos 54 senadores refeitos, votos do Acre atualizados, gráfico de pesquisas só com votos válidos e os 30 municípios de cada lado sem o corte de 10 por UF. Falta a revisão e o merge do André, e conferir no ar.
- [ ] Senado: conferir votos e percentuais no arquivo de resultados do TSE. Até aqui a conferência foi com a Agência Senado, a imprensa e o `politicos.json`.
- [ ] Pesquisas do 1º turno da página de análise: guardar a fonte de cada uma. Só Datafolha, Quaest, AtlasIntel e CNT/MDA foram conferidas.
- [ ] Pesquisa DataTrends: confirmar as faixas de 35 a 44 e de 45 a 59 anos e os números por renda no relatório do instituto (PDF no Poder360).
- [x] Mapa: quase empate mostra as casas que faltam (região Norte, 50,01% a 49,99%) e empate aparece como "Empate" (Marquinho, PR). PR 24 com merge e conferido no ar em 26/12/2026.
- [x] Linha do tempo, jurídico, economia e vagas no STF do 2º turno conferidos nas fontes: PR 20 com merge em 26/12/2026. A tabela com situação e link de cada afirmação está no corpo do PR.
- [ ] Ação de Flávio no TSE contra a chapa eleita: aberta em 22/12/2026, com cinco dias para a defesa. Atualizar a seção jurídica e a data do trecho quando houver novidade. A indicação ao STF, a dívida bruta e as tarifas dos EUA também mudam com o tempo.
- [ ] Sem fonte aberta: se houve pedido formal de anulação da eleição, a hora do discurso de Lula e o cancelamento formal do debate de 15/10 (a página não afirma nenhum dos três).
- [x] CSP completa: o `server.js` manda a política de `csp.js` e as travas não têm exceção (lote 5, onda 3): PR 23 com merge e conferido no ar em 26/12/2026. Decisão em `docs/adr/001-csp.md`.
- [x] Parágrafos ocupam a largura toda da coluna em todas as páginas: saiu o limite de 68 caracteres por linha do `boletim.css` e do `DESIGN.md`. A amostra (`docs/design/amostra.html`) acompanha, o `gerar_amostra.py` voltou a funcionar (lê `js/pagina-mapa.js` e as cores do `tokens.css`) e ganhou `--conferir`, com teste em `tests/amostra.test.js`. PR 27 com merge e CSS conferido no ar em 01/01/2027.

## Comandos
- `npm ci --ignore-scripts` (a pasta `node_modules` não vai para o Git)
- `npm test`
- `python scripts/conferir_numeros.py`
- `PORT=47317 node server.js` (a 4173 estava ocupada por outro programa)
- `node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md`
