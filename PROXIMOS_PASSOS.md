# Próximos passos

26/12/2026. PR 3 (mapa no celular) e PR 4 (governador por município) com merge e conferidos no ar em https://1e2turnos.up.railway.app. PR 5 (visual "Boletim de urna", só na página do 2º turno) com merge e conferido no ar. PR 6 (fotos guardadas no site) com merge e conferido no ar. PR 7 (análise com o exterior) com merge e conferido no ar.

## Feito
- Lotes 1 (dados) e 2 (segurança) do plano `docs/planos/2026-12-26-correcoes-e-visual.md` entraram na `main` pelo PR 2 e estão no ar. A seção "Estado" do plano é anterior ao merge: vale este arquivo.
- `ADMIN_PASSWORD` e `SECRET` trocadas na Railway (projeto `turnos`, serviço `1turno`).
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
- Em 412 px, RN, PB, PE, AL, SE e DF mostram só a sigla com o mapa afastado. O valor está na lista e no toque. Em tela larga, os cinco do Nordeste vão para o mar, com valor.
- Vermelho e azul só para os candidatos; a ação fica em tinta (preto; claro no tema escuro). O verde é só do "Conferido". Decisão do André em 26/12/2026: aplicar só na página do 2º turno.

## Não conferido
- Mapa em celular de verdade e no Safari (só Chromium, em 360, 412 e 1366 px).
- As cinco páginas com o visual novo em celular de verdade, leitor de tela, Firefox e Safari (só Chromium, em 320, 412 e 1366 px, claro e escuro).
- Login no painel com a senha nova (quem digita é o André).
- Se a Railway sobrescreve um `X-Real-IP` forjado.
- `scripts/seed_analytics.js` com a flag `--sim-apagar-tudo`.

## A fazer
- [x] Visual nas cinco páginas: PR 8 com merge e conferido no ar em 26/12/2026. Banca, 2ª rodada: 7,04, sem bloqueio (só avaliou a página do 2º turno).
- [ ] **PR dos textos e das fichas** (`fix/textos-e-ficha`): esperando o merge do André. "Cinco estados e o DF" e Caiado no PSD na linha do tempo; as 14 fichas de quem disputou o 2º turno mostram os dois turnos, com trava no `conferir_numeros.py`.
- [ ] Ficha do Eduardo Paes (RJ): o TSE ainda dá "2º turno" como situação dele no 1º, mas o RJ foi decidido no 1º turno depois da redistribuição de votos. Decidir se a ficha ganha uma nota.
- [ ] Recomendações da banca que ficaram: números em linhas de boletim em vez de cartões; estado "Virou" com ícone e palavra no 2º turno; vencedor no mapa sem depender de cor; `th` de linha e `caption`; iniciais quando a foto falha; teste com JSON indisponível.
- [ ] Cores dos partidos: levar as escritas em `index.html` e `mapa.html` para `tokens.json`.
- [ ] Ligar os 9 polígonos sem dado aos municípios (mesmo problema em presidente e governador); outros 5 municípios não têm polígono.
- [ ] Lote 3, parte 2: tokens aplicados nas cinco páginas; falta o resto do lote no plano.
- [ ] Mapa, achados fora do escopo da parte 1 (já existiam):
  - "Destaques" empilha 27 etiquetas, com as siglas dos estados por cima; no celular fica ilegível.
  - Em 412 px o Acre fica fora da tela na abertura.
  - A ajuda da legenda diz que cor escura é vitória acima de 60%, mas na escala a cor fica mais viva com a margem.
- [ ] Lote 4: README, sobras, licença e privacidade.
- [ ] Pendências de dados: governador 1T de SE e RJ no `index.html`, 9 polígonos sem dado em `mun_geo.json`, países na seção do exterior.
- [ ] CSP completa.

## Comandos
- `npm ci --ignore-scripts` (a pasta `node_modules` não vai para o Git)
- `npm test`
- `python scripts/conferir_numeros.py`
- `PORT=47317 node server.js` (a 4173 estava ocupada por outro programa)
- `node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md`
