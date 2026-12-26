# Plano: corrigir os dados, fechar a segurança e melhorar o visual

**Data:** 26/12/2026 · **Base:** `main` em `d2c0796` · **Método:** `/planeja-executa` (Fable 5.2 planeja e confere,
Opus 5.6 executa) · **Origem:** `C:\projetos\analises\2026-12-26-analise-projeto-1e2turnos.md` (os achados, com
arquivo e linha, estão lá; este plano só diz o que fazer com eles).

**Objetivo:** todo número do site sair dos boletins de urna, o painel deixar de ser atacável, e o site funcionar no
celular e aparecer quando for compartilhado.

**Fica de fora:** juntar o projeto com `apuracao-urnas`, publicar a página de anomalias, trocar de framework,
refazer o modelo de transferência (só a forma de apresentar muda).

**Quem decide:** merge, deploy, variáveis da Railway e apagar dados do analytics ficam com o André. Cada lote
termina em uma branch; PR só com o sim dele.

## Lotes

| Lote | Branch | Depende de | Gasto |
|---|---|---|---|
| 1. Dados | `fix/numeros-dos-boletins` | nada | médio |
| 2. Segurança | `fix/seguranca-painel-e-estaticos` | nada | médio |
| 3. Visual, acessibilidade e busca | `feat/visual-celular-e-compartilhamento` | 1 e 2 | difícil |
| 4. Casa em ordem | `chore/readme-e-sobras` | 2 | simples |

Os lotes 1 e 2 rodam em paralelo. O 2 move os arquivos públicos para `public/`; por isso o 3 e o 4 vêm depois dele.
Conflito previsto entre 1 e 2: os dois tocam os `.html` (o 1 edita, o 2 move). O 2 move com `git mv`, sem editar o
conteúdo das páginas, e o 1 entra primeiro na `main`; o 2 é rebaseado em seguida.

### Lote 1: dados

**Arquivos:** `2turno.html`, `index.html`, `mapa.html`, `data/` (só leitura, salvo `zz_data.json` se preciso),
novo `scripts/conferir_numeros.py`, `.github/workflows/`. **Não tocar:** `server.js`, `admin*.html`, CSS, layout.

1. `scripts/conferir_numeros.py` (com `--json` e saída diferente de 0 quando há divergência): lê
   `data/turnos_data.json` e compara com os números fixos das páginas (totais nacionais dos dois turnos, a lista
   `CRESC`, percentuais por UF citados no texto). **Escrever primeiro e ver falhar** com os erros de hoje.
2. `2turno.html:567`: trocar a lista `CRESC` digitada por valores calculados de `data/turnos_data.json` em tempo de
   carga, como `analise.html` faz.
3. Lula no 1º turno: 53.879.536 e 45,16% em `index.html:56,66,74,213` e `2turno.html:127`; refazer "2,22 milhões"
   e "10,38 milhões" (`2turno.html:127,157`).
4. `mapa.html:228,962`: total nacional igual ao da página do 2º turno (64.256.232 e 59.826.041), ou, se o mapa
   continuar sem as seções de junta do exterior, uma linha dizendo isso. Decidir pelo que o `docs/DADOS.md` permitir.
5. Redistribuição (`2turno.html:140-180`): 9.321.993 de todos os que não foram ao 2º turno + 4.776.241 válidos a
   mais = 14.098.234; "73,60% do ganho líquido", com a frase dizendo que é ganho líquido, não rastreio de eleitor.
6. `index.html:218`: ressalva dos "sete" segundos turnos alinhada com os "6" da linha 45.
7. Procedência: `index.html:37,250`, `2turno.html:53,431` e a janela de ajuda passam a dizer "boletins de urna do
   TSE; contexto de imprensa nas fontes". Tirar o "aproximados" de Tocantins e pôr o número exato.
8. `2turno.html:210,367`: "votos desperdiçados" vira "brancos e nulos"; a frase da "maior crise de credibilidade"
   sai ou ganha fonte.
9. Workflow novo que roda o `conferir_numeros.py` em todo push e PR.

**Prova:** `python scripts/conferir_numeros.py --json` devolve `{"divergencias": 0}` e código 0; com a lista
`CRESC` antiga de volta, devolve 24 UFs divergentes e código 1.

### Lote 2: segurança

**Arquivos:** `server.js`, `admin.html`, `admin-login.html`, `scripts/seed_analytics.js`, `2turno.html` (só a
linha do Lucide), `mapa.html` (só as linhas do Leaflet), `package.json`, novo `tests/`. Mover para `public/`:
páginas, `css/`, `js/`, `data/`, `assets/`. **Não tocar:** texto e números das páginas.

1. `express.static('public')`; `admin.html` servido só pela rota autenticada.
2. `admin.html`: montar as tabelas com `textContent` (ou `escH`), nunca `innerHTML` com dado do banco.
3. Em produção, não subir sem `ADMIN_PASSWORD` e `SECRET`; comparação da senha em tempo constante; limite de
   tentativas no login.
4. `checkToken`: conferir formato e tamanho antes do `timingSafeEqual`.
5. `/api/event`: lista de tipos aceitos, tipos de campo conferidos, limite por IP; tirar o evento `hover` do
   `js/tracker.js`.
6. `seed_analytics.js`: recusar com `NODE_ENV=production` ou sem `--sim-apagar-tudo`; marcar linhas falsas.
7. Lucide com versão fixa e `integrity`; `integrity` no Leaflet; `helmet` com os cabeçalhos básicos e
   `x-powered-by` desligado.
8. `npm test` (node:test) cobrindo os itens 1 a 6, com o servidor local e sem banco real.

**Prova:** servidor local: `curl` em `/server.js`, `/package.json`, `/scripts/seed_analytics.js` e `/admin.html`
(sem cookie) devolve 404 ou 401; cookie `admin_token=9999999999999.ab` devolve 401; teste do painel com
`<img src=x onerror=...>` no campo `target` mostra o texto e não cria elemento; `npm test` passa.
**Aviso antes do merge:** a Railway precisa ter `ADMIN_PASSWORD` e `SECRET`, senão o serviço não sobe.

### Lote 3: visual, acessibilidade e busca

Antes: `/prancha` no modo "tokens" (o projeto não tem `docs/design/`). Depois, os oito itens da seção 7 do
relatório, mais `<main>`, link de pular, `scope` nos cabeçalhos, botão nos cabeçalhos ordenáveis, `alt` em
`analise.html`, nome nos links de rede social, descrição, `og:image`, endereço canônico, `robots.txt`, `sitemap.xml`.

**Prova:** capturas em 412 px e 1366 px das cinco páginas sem nada cortado nem coberto; axe sem falha grave ou
séria; teste do mapa ampliado para o celular; prévia do link com imagem.

### Lote 4: casa em ordem

README (endereço, clone, dependências, como rodar, variáveis), apagar `assets/1turno/` e
`data/politicos.json` se nada usar, tirar `linkedin-carousel.html` do site, licença, aviso de privacidade com
prazo de retenção, `PROXIMOS_PASSOS.md`.

**Prova:** todos os links do README respondem 200; `grep` não acha referência aos arquivos apagados.

## Estado (26/12/2026, noite)

- [x] **Lote 1, dados.** Branch `fix/numeros-dos-boletins` (10 commits, até `34ceb02`), sem push. Conferido pelo
  planejador: `python scripts/conferir_numeros.py --json` dá 0 divergências em 624 números (antes das correções: 99);
  211 municípios virados recontados no CSV; tabela de cidades gerada de `data/cidades.json` (4 vencedores estavam
  trocados: Manaus, Duque de Caxias, Guarulhos, Porto Alegre).
- [x] **Lote 2, segurança.** Branch `fix/seguranca-painel-e-estaticos`, **empilhada sobre o lote 1** (16 commits à
  frente da `main`), sem push. Conferido: arquivos fora de `public/` dão 404, `/admin` redireciona, cookie malformado
  dá 401, `npm test` 21/21, cinco páginas sem erro de JavaScript em 1366 e 412 px, conferidor continua em 0.
- [ ] Lote 3, visual, acessibilidade e busca.
- [ ] Lote 4, casa em ordem.

**Ordem de merge:** lote 1, depois lote 2. Como o 2 contém o 1, um PR só da branch do lote 2 também serve.
**Antes do merge do lote 2:** a Railway precisa de `ADMIN_PASSWORD`, `SECRET` e `NODE_ENV=production`.

**Pendências achadas na execução (não feitas):**
- `index.html`: percentuais de governador no 1º turno de SE (59,27 × 57,71) e RJ (50,88 × 49,27) diferem do JSON.
- `data/mun_geo.json`: 9 polígonos sem dado; a camada por município não soma o total em GO, MG, MT, RN, RR e SP.
- `2turno.html`, seção do exterior: "62 países", "39 países" e percentuais por país não conferidos.
- `docs/DADOS.md` diz 53.879.538 para Lula no 1º turno; o CSV dá 53.879.536. Causa no Parquet do `D:` (desligado).
- CSP completa (as páginas usam script embutido e `onclick`) e `npm test` no CI.
- Inconclusivo: se a Railway sobrescreve um `X-Real-IP` forjado; teste com Postgres real; seed com a flag.
- O teste de XSS com navegador foi feito pelo executor (0 imagens no painel novo, 11 no antigo), não refeito.

O visual da central de colaboração do Radar GitHub é outro projeto: ganha plano próprio, em `radar-github`.
