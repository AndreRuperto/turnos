<p align="center">
  <img src="public/assets/logo/turnos-horizontal-preto.svg" alt="turnos" width="200">
</p>

<p align="center">
  <strong>Resultados das Eleições Gerais de 2026, no 1º e no 2º turno.</strong><br>
  <a href="https://1e2turnos.up.railway.app">1e2turnos.up.railway.app</a>
</p>

![Página do 1º turno, com o resultado para presidente e o menu de seções](docs/imagens/inicio.webp)

**Tecnologias:** HTML, CSS e JavaScript sem framework, Express e PostgreSQL no servidor, Python para tratar os boletins de urna.

Os números de votação vêm dos boletins de urna publicados pelo TSE. O contexto (pesquisas, listas de eleitos, questões jurídicas) vem da imprensa, com as fontes nas páginas. O site é feito em HTML, CSS e JavaScript sem framework e sem etapa de build, servido por um servidor Express.

## Páginas

| Página | O que mostra |
|---|---|
| [1º turno](https://1e2turnos.up.railway.app/) (`index.html`) | Presidente, mapa por estado, governadores, Senado, Câmara, Congresso de 2027, deputados de SP, RJ, DF e MG e calendário |
| [2º turno](https://1e2turnos.up.railway.app/2turno.html) (`2turno.html`) | Resultado, mapa, exterior, comparação com o 1º turno, abstenção, perfil do voto, governadores, linha do tempo e contestação |
| [Mapa](https://1e2turnos.up.railway.app/mapa.html) (`mapa.html`) | Presidente e governador por estado e município, com busca e destaques |
| [Análise](https://1e2turnos.up.railway.app/analise.html) (`analise.html`) | Migração e transferência de votos (estimativa), pesquisas e resultado, crescimento, participação, brancos e nulos |
| [Candidato](https://1e2turnos.up.railway.app/politico.html?id=280002542548) (`politico.html?id=...`) | Perfil, resultado, patrimônio declarado e candidaturas anteriores |

Há também o [aviso de privacidade](public/privacidade.html), ligado no rodapé das páginas.

## Dados

O caminho dos boletins até os arquivos do site está em [`docs/DADOS.md`](docs/DADOS.md), com a origem de cada arquivo de `public/data/`. Em resumo:

- **Votos:** [Boletim de Urna 2026, no Portal de Dados Abertos do TSE](https://dadosabertos.tse.jus.br/dataset/resultados-2026-boletim-de-urna).
- **Fotos:** pacotes de fotos divulgáveis do TSE.
- **Mapas:** malhas do IBGE.
- **Fichas dos candidatos:** API [Eleições.dev](https://eleicoes.dev).

## Como rodar

Precisa de Git e Node.js (o CI usa o 22).

```bash
git clone https://github.com/AndreRuperto/turnos.git
cd turnos
npm ci
npm start
```

O site abre em `http://localhost:3000`. Para usar outra porta, defina `PORT`. Abrir os arquivos direto do disco não funciona, porque as páginas carregam os dados pela rede.

### Variáveis de ambiente

Nenhuma é obrigatória para ver o site na sua máquina. O servidor lê um arquivo `.env`, que não vai para o Git.

| Nome | Para quê |
|---|---|
| `PORT` | Porta do servidor (padrão: 3000) |
| `DATABASE_URL` | Postgres onde as visitas são registradas. Sem ela, nada é gravado. Com ela, o servidor apaga os registros com mais de 90 dias |
| `ADMIN_PASSWORD` | Senha do painel em `/admin` |
| `SECRET` | Chave que assina a sessão do painel |
| `NODE_ENV` | Com `production`, o servidor exige `ADMIN_PASSWORD` e `SECRET` e liga as proteções de produção |

### Dependências

`npm ci` instala tudo o que o servidor usa: `express`, `pg` e `dotenv`. No navegador, as páginas buscam as letras no Google Fonts, e o mapa busca o Leaflet no unpkg e o fundo no ArcGIS.

Os scripts em Python usam só a biblioteca padrão, com estas exceções: o teste de tela precisa do Playwright, e o caminho dos boletins (`scripts/bu/`) precisa dos pacotes listados em [`docs/DADOS.md`](docs/DADOS.md).

## Segurança

O site manda em toda resposta uma política de segurança de conteúdo (CSP), que impede o navegador de rodar script embutido ou vindo de endereço fora da lista. A política fica em [`csp.js`](csp.js), e o porquê de cada regra está no [ADR 001](docs/adr/001-csp.md).

## Testes

Servidor e arquivos:

```bash
npm test
```

Números das páginas contra os boletins:

```bash
python scripts/conferir_numeros.py
```

Uma parte da conferência usa `mun_turnos.csv`, gerado por `scripts/bu/`, numa pasta `apuracao-urnas` ao lado do repositório. Sem o arquivo, essa parte é pulada.

Tela, em três larguras, claro e escuro:

```bash
pip install playwright==1.56.0
playwright install chromium
python scripts/testar_tela.py
```

## Publicação

O site roda na Railway, que publica a cada merge na branch `main`.

## Estrutura

| Caminho | O que tem |
|---|---|
| `server.js` | Servidor: arquivos de `public/`, registro de visitas e painel |
| `public/` | Páginas, estilos, scripts, dados e imagens |
| `admin.html`, `admin-login.html` | Painel, fora de `public/` |
| `csp.js` | Política de segurança de conteúdo (CSP) |
| `scripts/` | Conferências, geração de dados e o caminho dos boletins (`scripts/bu/`) |
| `tests/` | Testes do `npm test` |
| `docs/` | [Dados](docs/DADOS.md), [sistema de design](docs/design/DESIGN.md), decisões (`adr/`) e planos |

## Decisões editoriais

- Percentuais são de votos válidos, sem brancos e nulos, salvo indicação.
- O perfil do voto (gênero, idade, renda) vem de pesquisa, não das urnas.
- A transferência de votos é uma estimativa estatística, não um rastreio de eleitor.

## Licença

O código deste repositório está sob a [licença MIT](LICENSE).

A licença **não** cobre o que veio de fora, que segue as regras de cada fonte:

| O que | Fonte |
|---|---|
| Dados de votação e de candidaturas (`public/data/`) | [TSE, Portal de Dados Abertos](https://dadosabertos.tse.jus.br/) |
| Fotos dos candidatos (`public/assets/fotos/`) | TSE, pacotes de fotos divulgáveis |
| Malhas dos mapas (`public/data/*geo*.json`, `state_borders.json`, `brazil-simple.json`) | [IBGE](https://www.ibge.gov.br/) |
| Desenhos das regiões (`public/assets/region-*.svg`) | [`@svg-maps/brazil`](https://www.npmjs.com/package/@svg-maps/brazil), CC BY 4.0 |
| Fichas, bens e histórico dos candidatos | [Eleições.dev](https://eleicoes.dev) |
| Logos dos partidos (`public/assets/partidos/`) | marcas dos próprios partidos |

Feito por [André Ruperto](https://github.com/AndreRuperto).
