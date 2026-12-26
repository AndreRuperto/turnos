# Próximos passos

26/12/2026. PR 3 (mapa no celular) e PR 4 (governador por município) com merge e conferidos no ar em https://1e2turnos.up.railway.app. PR 5 (visual "Boletim de urna", só na página do 2º turno) com merge e conferido no ar. PR 6 (fotos guardadas no site) com merge e conferido no ar. PR 7 (análise com o exterior) com merge e conferido no ar.

## Feito
- Lotes 1 (dados) e 2 (segurança) do plano `docs/planos/2026-12-26-correcoes-e-visual.md` entraram na `main` pelo PR 2 e estão no ar. A seção "Estado" do plano é anterior ao merge: vale este arquivo.
- `ADMIN_PASSWORD` e `SECRET` trocadas na Railway (projeto `turnos`, serviço `1turno`).
- **Lote 3, parte 1:**
  - Mapa (`public/mapa.html`): busca inteira, legenda em faixa entre o mapa e o resultado, rótulos sem sobreposição, vírgula nos percentuais, "Flávio" na legenda e nos detalhes. No celular a página agora rola.
  - Tokens (`docs/design/`): `tokens.json`, `tokens.escuro.json`, `tokens.css` e `DESIGN.md`, rota "Boletim de urna". Só o `2turno.html` usa.
- **Fotos no próprio site** (`feat/fotos-locais`): 879 fotos dos pacotes oficiais do TSE em `public/assets/fotos`, com `scripts/fotos.py` e teste. Antes cada página pedia as fotos ao DivulgaCand, que recusa excesso de acessos (403).
- **Visual no 2º turno** (PR 5): `public/css/boletim.css` e `public/css/tokens.css` (gerado por `scripts/tokens_site.js`, com teste). Resultado em até 88 px antes do texto, letra sem serifa, cantos retos, botão em tinta.

- **Governador por município** (`fix/governador-por-municipio`): `mun_gov_geo.json` refeito dos boletins, com o nome de cada candidato; cor, detalhe, dica, busca e toque do mapa corrigidos; trava no `conferir_numeros.py`.
- **Análise com o exterior** (`fix/analise-exterior`): `turnos_data.json` ganhou a chave `exterior` e a página soma isso, com linha "Exterior" nas tabelas; os totais batem com os do 2º turno. A transferência virou estimativa, com os intervalos vindos do JSON. Lula no 1º turno corrigido para 53.879.536 no perfil. Travas: `tests/analise.test.js` e `conferir_numeros.py`.

## Decisões
- O exterior fica fora de `pres_1t` e `pres_2t`, porque o mapa e o conferidor contam 27 UFs ali. Só a análise soma os dois.
- Em 412 px, RN, PB, PE, AL, SE e DF mostram só a sigla com o mapa afastado. O valor está na lista e no toque. Em tela larga, os cinco do Nordeste vão para o mar, com valor.
- Vermelho e azul só para os candidatos; a ação fica em tinta (preto; claro no tema escuro). O verde é só do "Conferido". Decisão do André em 26/12/2026: aplicar só na página do 2º turno.

## Não conferido
- Mapa em celular de verdade e no Safari (só Chromium, em 360, 412 e 1366 px).
- Página do 2º turno com o visual novo em celular de verdade e no Safari (só Chromium, em 320, 412 e 1366 px, claro e escuro).
- Login no painel com a senha nova (quem digita é o André).
- Se a Railway sobrescreve um `X-Real-IP` forjado.
- `scripts/seed_analytics.js` com a flag `--sim-apagar-tudo`.

## A fazer
- [ ] **Visual nas outras páginas: esperando a banca passar.** Regra do André (26/12/2026): nota verificada de 7 ou mais, nenhum bloqueio e segunda opinião a favor. 1ª rodada: 5,02, com um bloqueio (relatório em `_auditoria-profissional/banca/2026-12-26-turnos-boletim.md`). Segunda opinião: a favor, uma página por PR, mapa por último.
  Corrigir na página do 2º turno, nesta ordem, e rodar a banca de novo:
  - [ ] Linha do tempo, ordenação e ajuda "?" por teclado (bloqueio B01).
  - [ ] Mapas no tema escuro: escala no mesmo sentido da legenda e rótulos com 4,5:1; nomes dos 27 governadores em texto.
  - [ ] Janela de ajuda: não abrir sozinha, fechar com Esc, caber em 320 px.
  - [ ] Picote e linha de identificação em cada trecho, como no `DESIGN.md`.
  - [ ] Marca na família nova e logo sem o "2" solto, no `shared.css` (vale para todas as páginas).
  - [ ] Todas as cores antigas ligadas aos tokens; vermelho e azul só para os candidatos; cor própria para "Outros candidatos".
  - [ ] Ícones no próprio site: sem o unpkg, os 30 eventos deixam de abrir.
  - [ ] `<main>`, link de pular, `npm test` e teste de tela no CI.
  - Ordem depois de passar: político, 1º turno, análise, mapa.
- [ ] Ligar os 9 polígonos sem dado aos municípios (mesmo problema em presidente e governador); outros 5 municípios não têm polígono.
- [ ] Lote 3, parte 2: aplicar os tokens nas outras páginas e o resto do lote no plano.
- [ ] Mapa, achados fora do escopo da parte 1 (já existiam):
  - "Destaques" empilha 27 etiquetas, com as siglas dos estados por cima; no celular fica ilegível.
  - Em 412 px o Acre fica fora da tela na abertura.
  - Menu do topo corta "2º turno" em 412 px e o logo claro mostra um "2" solto (o logo já está certo no 2º turno; falta nas outras).
  - A ajuda da legenda diz que cor escura é vitória acima de 60%, mas na escala a cor fica mais viva com a margem.
- [ ] Lote 4: README, sobras, licença e privacidade.
- [ ] Pendências de dados: governador 1T de SE e RJ no `index.html`, 9 polígonos sem dado em `mun_geo.json`, países na seção do exterior.
- [ ] CSP completa e `npm test` no CI.

## Comandos
- `npm ci --ignore-scripts` (a pasta `node_modules` não vai para o Git)
- `npm test`
- `python scripts/conferir_numeros.py`
- `PORT=47317 node server.js` (a 4173 estava ocupada por outro programa)
- `node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md`
