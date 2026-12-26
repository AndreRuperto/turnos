#!/usr/bin/env python3
"""Gera as imagens de compartilhamento (og:image) do site: public/assets/og/<pagina>.png, 1200×630.

A manchete é o <h1> da própria página e os números saem de public/data/turnos_data.json (27 UFs mais o
exterior). Nenhum resultado é digitado aqui. Cores e fontes vêm de public/css/tokens.css; se a fonte da
web não carregar, vale a reserva do token. Depois de gerar, cada arquivo é conferido (PNG, tamanho em
pixels e em bytes) e a imagem só substitui a antiga se o texto couber inteiro.

exemplos:
  python scripts/gerar_og.py
  python scripts/gerar_og.py --json
  python scripts/gerar_og.py --pagina 2turno --saida /tmp/og

código de saída: 0 tudo gerado e conferido, 1 se alguma imagem falhou, 2 se faltar arquivo ou o Playwright.
Precisa de: pip install playwright && playwright install chromium
"""
import argparse
import html
import json
import re
import struct
import sys
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / "public"
LARGURA, ALTURA, MINIMO = 1200, 630, 5 * 1024
CANDIDATOS = {"13": ("Lula", "lula"), "22": ("Flávio", "flavio")}
TURNOS = {"pres_1t": "1º turno · 4 de outubro de 2026", "pres_2t": "2º turno · 25 de outubro de 2026"}
# página -> turnos mostrados (vazio: a página não tem resultado próprio)
PAGINAS = {"index": ("pres_1t",), "2turno": ("pres_2t",), "mapa": ("pres_2t",), "analise": ("pres_1t", "pres_2t"),
           "politico": ("pres_2t",), "privacidade": ()}

ESTILO = """
*{box-sizing:border-box;margin:0;padding:0;border-radius:0}
body{width:1200px;height:630px;overflow:hidden;background:var(--cor-fundo-base);color:var(--cor-texto-primario);
  font-family:var(--fonte-texto);padding:32px}
main{height:100%;background:var(--cor-fundo-superficie);border-top:6px solid var(--cor-borda-forte);padding:28px 48px 26px;
  display:flex;flex-direction:column}
header{display:flex;align-items:center;gap:16px;padding-bottom:18px;border-bottom:3px dashed var(--cor-borda-picote)}
header svg{width:46px;height:46px}
.marca,h1,.nome,.num{font-family:var(--fonte-titulo);font-stretch:75%;font-weight:800}
.marca{font-size:48px;line-height:1}
.quando{margin-left:auto;font-family:var(--fonte-dados);font-size:22px;color:var(--cor-texto-secundario)}
h1{font-size:58px;line-height:1.06;padding:22px 0 0;text-wrap:balance}
.placar{margin-top:auto}
.linha{display:flex;align-items:baseline;gap:20px;padding-top:8px}
.nome{font-size:54px;min-width:170px}
.votos{font-family:var(--fonte-dados);font-size:22px;color:var(--cor-texto-secundario)}
.num{margin-left:auto;font-size:88px;line-height:1;font-variant-numeric:tabular-nums}
.duplo .num{font-size:72px}
.num small{font-family:var(--fonte-texto);font-size:40px;font-weight:600;color:var(--cor-texto-secundario)}
.barra{height:14px;background:var(--cor-fundo-sutil);margin-top:4px}
.barra i{display:block;height:100%}
.lula .nome,.lula .num{color:var(--cor-candidato-lula-texto)} .lula i{background:var(--cor-candidato-lula-area)}
.flavio .nome,.flavio .num{color:var(--cor-candidato-flavio-texto)} .flavio i{background:var(--cor-candidato-flavio-area)}
.aviso{padding-top:28px;margin-bottom:auto;font-size:36px;line-height:1.35;color:var(--cor-texto-secundario)}
footer{display:flex;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:3px dashed var(--cor-borda-picote);
  font-size:20px;color:var(--cor-texto-secundario)}
"""


def pct(v):
    return f"{v:.2f}".replace(".", ",")


def milhar(v):
    return f"{v:,}".replace(",", ".")


def resultado(dados, turno):
    """Total nacional de um turno (UFs e exterior), do mais votado para o segundo."""
    votos = dict(dados["exterior"][turno]["votos"])
    for uf in dados[turno].values():
        for numero, q in uf["votos"].items():
            votos[numero] = votos.get(numero, 0) + q
    validos = sum(votos.values())
    lista = [{"numero": n, "nome": nome, "classe": classe, "votos": votos[n], "pct": 100 * votos[n] / validos}
             for n, (nome, classe) in CANDIDATOS.items()]
    return sorted(lista, key=lambda c: -c["votos"])


def manchete(pagina):
    if pagina == "politico":  # o h1 dela é o nome do candidato, escrito por JavaScript
        return "Candidatos de 2026: perfil, votos e patrimônio"
    texto = (PUBLIC / f"{pagina}.html").read_text(encoding="utf-8")
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", texto, re.S)
    if not h1:
        raise ValueError(f"{pagina}.html não tem <h1>: a manchete sai dele")
    return html.unescape(re.sub(r"<[^>]+>", "", h1.group(1))).strip()


def pagina_html(pagina, dados, tokens, marca):
    turnos = PAGINAS[pagina]
    e = html.escape
    if not turnos:
        corpo = '<p class="aviso">O que este site registra sobre quem visita.</p>'
        quando = "Eleições de 2026"
    else:
        linhas = []
        finais = resultado(dados, turnos[-1])
        antes = {c["numero"]: c["pct"] for c in resultado(dados, turnos[0])}
        for c in finais:
            numero = f'{pct(c["pct"])}<small>%</small>'
            if len(turnos) > 1:
                numero = f'<small>{pct(antes[c["numero"]])}% → </small>{numero}'
            linhas.append(f'<div class="{c["classe"]}"><div class="linha"><span class="nome">{c["nome"]}</span>'
                          f'<span class="votos">{milhar(c["votos"])} votos</span><span class="num">{numero}</span></div>'
                          f'<div class="barra"><i style="width:{c["pct"]:.2f}%"></i></div></div>')
        corpo = f'<div class="placar{" duplo" if len(turnos) > 1 else ""}">{"".join(linhas)}</div>'
        quando = "Do 1º ao 2º turno de 2026" if len(turnos) > 1 else TURNOS[turnos[0]]
    fonte = "Votos válidos · boletins de urna do TSE" if turnos else "Turnos · eleições de 2026"
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75,800&family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>{tokens}{ESTILO}</style></head><body><main>
<header>{marca}<span class="marca">Turnos</span><span class="quando">{e(quando)}</span></header>
<h1>{e(manchete(pagina))}</h1>
{corpo}
<footer><span>{e(fonte)}</span><span>1e2turnos.up.railway.app</span></footer>
</main></body></html>"""


def conferir(arquivo):
    """Lê o arquivo gerado. Devolve (largura, altura, bytes) ou levanta ValueError."""
    if not arquivo.is_file():
        raise ValueError("o arquivo não foi criado")
    dados = arquivo.read_bytes()
    if dados[:8] != b"\x89PNG\r\n\x1a\n" or dados[12:16] != b"IHDR":
        raise ValueError("não é um PNG")
    largura, altura = struct.unpack(">II", dados[16:24])
    if (largura, altura) != (LARGURA, ALTURA):
        raise ValueError(f"saiu com {largura}×{altura}, deveria ter {LARGURA}×{ALTURA}")
    if len(dados) <= MINIMO:
        raise ValueError(f"só {len(dados)} bytes, parece vazia")
    return largura, altura, len(dados)


def gerar(nav, pagina, dados, tokens, marca, saida):
    pg = nav.new_page(viewport={"width": LARGURA, "height": ALTURA}, color_scheme="light")
    try:
        pg.set_content(pagina_html(pagina, dados, tokens, marca), wait_until="load")
        pg.evaluate("document.fonts.ready.then(()=>true)")
        web = pg.evaluate("[...document.fonts].some(f=>f.family.includes('Archivo')&&f.status==='loaded')")
        sobra = pg.evaluate("""(()=>{const m=document.querySelector('main');
            const fora=[...document.querySelectorAll('.linha>*,header>*,footer>*,h1')].some(e=>e.getBoundingClientRect().right>1168||e.scrollWidth>e.clientWidth+1&&e.clientWidth>0);
            return m.scrollHeight>m.clientHeight+1||fora})()""")
        if sobra:
            raise ValueError("o texto não cabe na imagem")
        temporario = saida / f".{pagina}.tmp.png"
        pg.screenshot(path=temporario)
    finally:
        pg.close()
    try:
        largura, altura, tamanho = conferir(temporario)
        destino = saida / f"{pagina}.png"
        temporario.replace(destino)
    finally:
        temporario.unlink(missing_ok=True)
    return {"arquivo": str(destino), "largura": largura, "altura": altura, "bytes": tamanho,
            "fonte": "da web" if web else "reserva do token"}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--json", action="store_true", help="saída em JSON")
    ap.add_argument("--pagina", action="append", choices=list(PAGINAS), help="só esta página (pode repetir)")
    ap.add_argument("--saida", type=Path, default=PUBLIC / "assets" / "og", help="pasta das imagens")
    a = ap.parse_args()
    try:
        from playwright.sync_api import sync_playwright
        dados = json.loads((PUBLIC / "data" / "turnos_data.json").read_text(encoding="utf-8"))
        tokens = (PUBLIC / "css" / "tokens.css").read_text(encoding="utf-8")
        marca = (PUBLIC / "assets" / "favicon" / "boletim.svg").read_text(encoding="utf-8")
    except (ImportError, OSError) as e:
        print(f"Faltou uma peça: {e}. Instale o Playwright ou rode a partir do repositório.", file=sys.stderr)
        return 2
    try:
        a.saida.mkdir(parents=True, exist_ok=True)
    except OSError as e:
        print(f"Não consegui criar a pasta {a.saida}: {e.strerror}. Aponte --saida para uma pasta.", file=sys.stderr)
        return 2
    res = {}
    with sync_playwright() as p:
        nav = p.chromium.launch()
        for pagina in a.pagina or PAGINAS:
            try:
                res[pagina] = {"ok": True, **gerar(nav, pagina, dados, tokens, marca, a.saida)}
            except Exception as e:
                res[pagina] = {"ok": False, "erro": str(e).splitlines()[0]}
        nav.close()
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=1))
    else:
        for pagina, r in res.items():
            print(f"ok    {pagina}: {r['largura']}×{r['altura']}, {r['bytes']} bytes, fonte {r['fonte']} → {r['arquivo']}"
                  if r["ok"] else f"FALHA {pagina}: {r['erro']}")
    return 0 if all(r["ok"] for r in res.values()) else 1


if __name__ == "__main__":
    for fluxo in (sys.stdout, sys.stderr):
        fluxo.reconfigure(encoding="utf-8")
    sys.exit(main())
