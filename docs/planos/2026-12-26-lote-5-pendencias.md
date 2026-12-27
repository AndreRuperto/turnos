# Plano: fechar as quatro pendências (banca, cores dos partidos, resto do lote 3, CSP)

**Data:** 26/12/2026 · **Base:** `main` em `21bec85` · **Método:** `/planeja-executa` (Fable 5.2 planeja e confere;
Sonnet 5.6 executa o que é mecânico, Opus 5.6 o que pede olho de design) · **Branch de integração:** `feat/lote-5`,
no worktree `C:\projetos\turnos-lote-5`.

**Objetivo:** nenhuma página depender de script embutido (CSP ligada), as cores dos partidos virem dos tokens, as
recomendações da banca que ficaram entrarem, e o site aparecer com imagem e descrição quando for compartilhado.

**Fica de fora:** tirar os `style="..."` das páginas (são 278, quase todos montados em JavaScript; a CSP fica com
`style-src 'unsafe-inline'`, ver "Decisões"), trocar de framework, mudar número ou texto de resultado, mexer em
`public/data/`, Safari e celular de verdade.

**Quem decide:** merge, deploy, variáveis da Railway e apagar qualquer coisa ficam com o André. Os executores não
abrem PR, não fazem push para a `main` e não instalam programa.

## Por que três ondas

Os quatro itens mexem nas mesmas cinco páginas. Dois agentes na mesma página se atropelam. Por isso o corte é por
**arquivo**, não por tema:

- **Onda 1** só toca arquivos compartilhados (tokens, CSS, JS comum, scripts de teste, servidor). Nenhuma página.
- **Onda 2** tem um agente por página. Cada um só toca a sua página e o `.js` novo dela.
- **Onda 3** liga a CSP no servidor e fecha as travas.

Cada onda vira um PR. As ondas 1 e 2 não mudam o comportamento em produção de forma arriscada; só a onda 3 liga a CSP.

## Onda 1: base (dois executores em paralelo, arquivos separados)

### 1A. Base de design (Opus)

**Arquivos:** `docs/design/tokens.json`, `docs/design/tokens.escuro.json`, `docs/design/tokens.css` (gerado),
`docs/design/DESIGN.md`, `public/css/tokens.css` (gerado por `scripts/tokens_site.js`), `public/css/boletim.css`,
`public/css/shared.css`, `public/js/shared.js`, `public/js/boletim.js`.
**Não tocar:** qualquer `.html`, `server.js`, `scripts/`, `tests/`, `public/data/`.

1. **Cores dos partidos e do espectro nos tokens.** Hoje estão em `public/index.html:1012` (`PCOL`),
   `public/index.html:1041` (`SPEC`) e `public/mapa.html:467` (`PARTY_COLORS`). `tokens.json` já tem
   `escala.partido.*` para alguns (linha 99 e 1224). Completar com todos os partidos das três listas e com as seis
   faixas do espectro, com par claro e escuro que passe contraste 3:1 contra o fundo como preenchimento. Onde as
   listas divergem para o mesmo partido, vale a do mapa; anotar a divergência no relato.
   Regerar: `node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md` e
   `node scripts/tokens_site.js`.
2. **`corDoPartido(sigla)` e `corDoEspectro(chave)` em `shared.js`:** leem a variável CSS do token
   (`getComputedStyle`), com reserva neutra. As páginas vão trocar as listas por essas funções na onda 2.
3. **Foto que falha mostra iniciais** (banca). Um único ouvinte de `error` em fase de captura no `document`, em
   `shared.js`: para `img.cand-photo`, `img.photo` e `img[data-nome]`, troca a imagem por um `<span class="iniciais">`
   com as iniciais do `alt` ou do `data-nome`, com `role="img"` e `aria-label`. Outras imagens que falham só somem.
   Isso substitui os 26 `onerror="..."` das páginas, que a CSP proíbe.
4. **Componentes novos em `boletim.css`**, seguindo `DESIGN.md` (cantos retos, tinta, sem cartão):
   - `.linhas-boletim` (lista de rótulo e valor em linhas, com pontilhado, para trocar os cartões de número);
   - `.estado-virou` e `.estado-manteve` (ícone + palavra, nunca só cor);
   - `.sem-dado` (aviso de "não carregou, tente de novo" com botão);
   - `.scroll` com sombra na borda quando rola e primeira coluna fixa abaixo de 600 px;
   - `.iniciais`.
   Documentar cada um na seção "Components" do `DESIGN.md`.
5. **`avisarFalha(alvo, oQue, tentarDeNovo)` em `boletim.js`:** escreve o `.sem-dado` com a frase da voz do
   projeto ("Os municípios não carregaram. Tente de novo.").

**Prova:** `npm test` passa (inclui `tests/tokens.test.js`); `python -X utf8 scripts/testar_tela.py` continua com
0 falhas (nada mudou nas páginas); uma página de teste em `docs/design/componentes.html` mostra os cinco
componentes nos dois temas, e o executor devolve as capturas em 412 e 1366 px.

### 1B. Travas e busca (Sonnet)

**Arquivos:** `scripts/conferir_numeros.py`, `scripts/fotos.py`, `scripts/testar_tela.py`, `tests/*.js`,
`scripts/gerar_og.py` (novo), `public/robots.txt`, `public/sitemap.xml`, `public/assets/og/` (novo), `csp.js` (novo,
na raiz). **Não tocar:** qualquer `.html`, `public/css/`, `public/js/`, `server.js`.

1. **Página = HTML + o `.js` dela.** Na onda 2 o script embutido de cada página vai para `public/js/pagina-<nome>.js`.
   Fazer `conferir_numeros.py`, `scripts/fotos.py`, `tests/analise.test.js` e `tests/fotos.test.js` lerem a página
   **junto** com `js/pagina-<nome>.js` quando ele existir. Hoje o arquivo não existe, então nada muda agora.
   Prova própria: o total de números conferidos é o mesmo de antes (anotar o número).
2. **`csp.js`:** exporta a política como objeto e como texto (ver "Decisões"). Ainda não é usada pelo servidor.
3. **`testar_tela.py` serve com a CSP** (lê o texto de `node -e` ou de um `csp.json` gerado; escolher o mais simples)
   e guarda as violações (`securitypolicyviolation` e erro de console). **Página migrada** é a que não tem
   `<script>` sem `src` nem atributo `on...=`. Para página migrada, violação é falha. Para as outras, só conta.
   Assim cada página liga a própria trava quando for migrada, sem ninguém editar este arquivo na onda 2.
4. **Teste com JSON indisponível** (banca), no mesmo script: para cada página que usa `fetch`, bloquear `data/*.json`
   e exigir um `.sem-dado` visível e nenhum "Carregando" eterno. Mesma regra: só reprova página migrada.
5. **Travas estáticas em `tests/boletim.test.js`:** página migrada tem `<meta name="description">`, `og:title`,
   `og:image`, `link rel="canonical"`, toda `<table>` com `<caption>` e toda `<img>` com `alt`.
6. **`robots.txt` e `sitemap.xml`** com as seis páginas em `https://1e2turnos.up.railway.app`.
7. **`scripts/gerar_og.py`** (Playwright, com `--json` e `--help`): gera `public/assets/og/<pagina>.png` em
   1200×630 com a manchete e o resultado, nos tokens. Conferir o arquivo gerado (tamanho, dimensão), não o código 0.

**Prova:** `npm test`, `python -X utf8 scripts/conferir_numeros.py` (0 divergências, mesmo total de números) e
`python -X utf8 scripts/testar_tela.py` sem falha; `curl` local em `/robots.txt` e `/sitemap.xml` dá 200; as seis
imagens existem com 1200×630. Trava provada: uma cópia de `privacidade.html` (já migrada) com um `onclick` falha.

## Onda 2: uma página por executor (no máximo três de cada vez)

Vale para todos. **Arquivos:** só a página e o `public/js/pagina-<nome>.js` novo. **Não tocar:** outra página,
CSS e JS compartilhados, `scripts/`, `tests/`, `server.js`, `public/data/`. Se faltar algo na base, **parar e
perguntar** ao planejador, em vez de editar arquivo de outro lote.

Passos comuns, nesta ordem, com um commit por passo:
1. Mover o script embutido para `js/pagina-<nome>.js`, sem mudar o código. Rodar as três provas.
2. Tirar todo `on...=`: `onerror` some (a base cuida); `onclick` vira `addEventListener` ou delegação.
3. Trocar listas de cor por `corDoPartido` e `corDoEspectro`. Cor fixa de candidato vira token.
4. `fetch` que falha chama `avisarFalha`.
5. `<head>`: descrição, `og:title`, `og:description`, `og:image` (`assets/og/<pagina>.png`), `og:url`,
   `twitter:card`, `link rel="canonical"`. Tirar do `<head>` o `<style>` que sobrou do export (`color-scheme`,
   `safe-area`) só se as capturas não mudarem.
6. Toda `<table>` com `<caption>` (pode ser `.visually-hidden`) e `th scope="row"` na primeira coluna.
7. Os itens próprios da página (abaixo).

| Lote | Página | Itens próprios | Modelo |
|---|---|---|---|
| 2A | `index.html` | capa com o duelo logo abaixo da manchete; os quatro números em duas colunas no celular; cartões de número viram `.linhas-boletim`; no cartograma, o vencedor de cada estado sem depender de cor (letra ou marca no quadrado, e na legenda) | Opus |
| 2B | `2turno.html` | gráfico da virada em duas linhas no alto (45,16 → 51,79 e 47,03 → 48,21, valores lidos de `turnos_data.json`); estado "Virou" com ícone e palavra na tabela de cidades (linha 604) e nos municípios; cartões de número viram `.linhas-boletim`; cartograma sem depender de cor | Opus |
| 2C | `mapa.html` | vencedor sem depender de cor na lista e no detalhe (o mapa em si fica com cor, mais o texto que já tem); os dois `<style>` e os `style=` do menu ficam; `imgFallback` (linha 1070) passa para a base | Sonnet |
| 2D | `analise.html` | 14 `on...=`; 5 imagens sem `alt`; cartões de número viram `.linhas-boletim`; linha de método em cada gráfico já existe (`.ident`): conferir que nenhum ficou sem | Sonnet |
| 2E | `politico.html`, `privacidade.html`, `admin.html`, `admin-login.html` | na `privacidade.html`: tags do `<head>`, sair de `PENDENTES_DE_HEAD` (em `tests/paginas.test.js`, única linha de teste que este lote toca) e citar a Wikimedia entre os outros serviços, porque o mapa busca as bandeiras lá; `toggleBens` (linha 370) por delegação; os scripts do painel vão para `admin/painel.js` e `admin/login.js`, **fora de `public/`**, servidos só por rota (a rota do painel exige login); esta é a única exceção ao "não tocar `server.js`" e ao teste, e só para essas duas rotas | Sonnet |

**Prova de cada lote:** `npm test`; `python -X utf8 scripts/conferir_numeros.py` com 0 divergências e o mesmo total
de números; `python -X utf8 scripts/testar_tela.py --fotos <pasta>` sem falha, com a página agora contada como
migrada e 0 violações de CSP; `grep -c "<script>" public/<pagina>.html` devolve 0 e
`grep -cE ' on[a-z]+=' ` devolve 0. O executor devolve as capturas da página em 412 e 1366 px, claro e escuro.

## Onda 3: ligar a CSP (Sonnet, depois da onda 2 inteira conferida)

**Arquivos:** `server.js`, `tests/servidor.test.js`, `README.md`, `docs/adr/001-csp.md` (novo), `PROXIMOS_PASSOS.md`.

1. `server.js` manda `Content-Security-Policy` com o texto de `csp.js` em toda resposta.
2. Teste: o cabeçalho existe, não tem `'unsafe-inline'` nem `'unsafe-eval'` em `script-src`, e as páginas
   públicas não têm script embutido.
3. `testar_tela.py`: tirar a regra de "página migrada". Violação reprova qualquer página.
4. ADR curto com a decisão do `style-src` e o que faria revisitar.

**Prova:** `curl -sI` local mostra o cabeçalho; `npm test`; `testar_tela.py` com 0 violações nas seis páginas e no
login do painel; o mapa carrega os quadros do ArcGIS e o Leaflet com a CSP ligada (teste com rede liberada só para
esses dois endereços).

## Decisões (do planejador; o André pode mudar)

- **Política:** `default-src 'self'`; `script-src 'self' https://unpkg.com`; `style-src 'self' 'unsafe-inline'
  https://fonts.googleapis.com https://unpkg.com`; `font-src https://fonts.gstatic.com`; `img-src 'self' data:
  https://server.arcgisonline.com https://upload.wikimedia.org` (as 27 bandeiras do mapa vêm da Wikimedia); `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`;
  `form-action 'self'`; `frame-ancestors 'self'`.
- **`style-src` fica com `'unsafe-inline'`.** Tirar exigiria reescrever 278 estilos montados em texto, com risco
  alto de quebrar tela e ganho pequeno: o que a CSP precisa barrar é script injetado, e isso ela barra.
- **Três PRs, um por onda,** em vez de oito. As branches dos lotes entram em `feat/lote-5` por merge local feito
  pelo planejador, depois de conferidas.
- **Modelos:** Sonnet no que é mecânico, Opus no que pede olho. Lote que falhar duas vezes pelo mesmo motivo sobe
  de modelo ou volta para o planejador.

## Riscos

- **Outra sessão está mexendo em `2turno.html` e em `scripts/conferir_numeros.py`** (worktree
  `fix/numeros-2t-fontes`, com mudanças ainda sem commit em 26/12, 18h30). Os lotes 1B e 2B tocam esses dois
  arquivos. Eles só começam depois de essa branch entrar na `main`, ou de o André dizer que pode seguir; senão
  vira conflito. A 1A pode começar antes.
- **Mover o script muda o que os conferidores leem.** Por isso a 1B vem antes, e toda prova exige o mesmo total
  de números conferidos.
- **Cache de 1 hora:** HTML novo com `.js` antigo em cache quebraria a página. Cada página referencia o seu `.js`
  com `?v=<data>`.
- **Limite:** a onda 2 é a mais cara (cinco agentes lendo arquivos de 60 a 120 KB). Checkpoint (commit e push da
  branch do lote) ao fim de cada lote; em 85% da sessão, só um lote por vez; em 95%, parar e salvar.
- **Prova que falha:** uma vez, volta ao executor com o erro exato; duas vezes, o planejador assume ou muda o plano.

## O que a onda 1 ensinou (vale para a onda 2)

- Funções da base, todas em `public/js/shared.js`: `corDoPartido(sigla[, true])`, `corDoEspectro(chave[, true])`
  (com `true` devolvem o hex do tema, para o `<canvas>` do Leaflet, que precisa repintar ao trocar o tema) e
  `avisarFalha(alvo, 'Os municípios', carregar)`. Foto: `data-nome`, `data-cor`, `data-iniciais`.
- Classes: `.linhas-boletim` (`<dl>` com `<div><dt><dd>`), `.estado-virou`, `.estado-manteve`, `.sem-dado`,
  `.iniciais`, `.visually-hidden`. Demonstração em `docs/design/componentes.html`.
- O `index.html` tem uma quarta lista de cores, `CAMG`/`SENG` (hemiciclos): o 2A troca também.
- A página passa a contar como migrada quando sai o último `on...=`. Daí até os commits de `avisarFalha` e do
  `<head>`, as travas falham: é esperado, e a prova vale no fim do lote.
- `tests/analise.test.js` roda o script da análise com um documento de mentira. Função nova da base chamada no
  `renderAll` precisa de um substituto lá: o 2D pode tocar esse arquivo, e só ele.
- Primeira coluna parada não vale para célula com `colspan` (`2turno.html`, linha "Total").
- `testar_tela.py` pode falhar por `ERR_NO_BUFFER_SPACE` ou tempo esgotado quando dois agentes rodam juntos.
  Se for isso, repetir a rodada antes de tratar como defeito.

## Não será conferido

Safari, Firefox, celular de verdade e leitor de tela; a prévia do link dentro do WhatsApp e do LinkedIn (só o
`curl` das tags e a imagem); a CSP com o banco de produção.

## Estado

- [x] 1A. Base de design: branch `feat/lote5-1a-base-design`, até `efb482a`. Conferido em 26/12: 40 testes, 0 divergências em 1.465, tela sem falha, capturas olhadas.
- [x] 1B. Travas e busca: branch `feat/lote5-1b-travas-e-busca`, até `a5516f1`. Conferido em 26/12, junto com a 1A.
- [x] 2A. `index.html`: branch `feat/lote5-2a-index`, até `361c7a8`. Conferido em 26/12.
- [x] 2B. `2turno.html`: branch `feat/lote5-2b-2turno`, até `fc3b30c`. Conferido em 26/12.
- [x] 2C. `mapa.html`: branch `feat/lote5-2c-mapa`, até `a5c4ee6`. Conferido em 26/12.
- [x] 2D. `analise.html`: branch `feat/lote5-2d-analise`. Conferido em 26/12.
- [x] 2E. `politico.html`, privacidade e painel: branch `feat/lote5-2e-politico`, até `f2ef165`. Conferido em 26/12.
- [x] 3. Ligar a CSP: branch `feat/lote5-3-csp`. Conferido em 26/12: 43 testes, 0 divergências em 1.473, tela sem falha e sem violação.
