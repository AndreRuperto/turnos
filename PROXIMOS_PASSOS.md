# Próximos passos

26/12/2026, branch `wip/2026-12-26-retomada-lote-3` (a partir da `main` em `b3ffdac`).

## Feito
- Lotes 1 (dados) e 2 (segurança) do plano `docs/planos/2026-12-26-correcoes-e-visual.md` entraram na `main` pelo PR 2. A seção "Estado" do plano é anterior ao merge: vale este arquivo.
- Deploy conferido em https://1e2turnos.up.railway.app: páginas, números, bloqueio dos arquivos internos e gravação de estatísticas.
- `ADMIN_PASSWORD` e `SECRET` trocadas na Railway (projeto `turnos`, serviço `1turno`).

## Não conferido
- Login no painel com a senha nova (quem digita é o André).
- Se a Railway sobrescreve um `X-Real-IP` forjado.
- `scripts/seed_analytics.js` com a flag `--sim-apagar-tudo`.

## A fazer
- [ ] Lote 3 (visual), começando pela `/prancha` no modo tokens. Espera o sim do André.
  - Mapa em 412 px: busca cortada, legenda cobrindo o resultado do Flávio, rótulos do Nordeste sobrepostos, "54.0%" com ponto, "Bolsonaro" na legenda.
- [ ] Lote 4: README, sobras, licença e privacidade.
- [ ] Pendências de dados: governador 1T de SE e RJ no `index.html`, 9 polígonos sem dado em `mun_geo.json`, países na seção do exterior, 2 votos em `docs/DADOS.md`.
- [ ] CSP completa e `npm test` no CI.

## Comandos
- `npm test`
- `python scripts/conferir_numeros.py`
