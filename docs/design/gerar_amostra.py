"""Gera docs/design/amostra.html: a identidade "Boletim de urna" para ver antes de decidir.

Uma página só, com os tokens de tokens.css e números de public/data. Não faz parte do site.
Uso: python docs/design/gerar_amostra.py             grava a amostra
     python docs/design/gerar_amostra.py --conferir  não grava: falha se a amostra gravada estiver desatualizada
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SITE = AQUI.parents[1] / "public"
ler = lambda n: json.loads((SITE / "data" / n).read_text(encoding="utf-8"))
br = lambda n: f"{n:,}".replace(",", ".")
pc = lambda a, t, c=1: f"{100 * a / t:.{c}f}".replace(".", ",")

TOKENS = (AQUI / "tokens.css").read_text(encoding="utf-8")
mapa = (SITE / "js" / "pagina-mapa.js").read_text(encoding="utf-8")
GOV = {m[0]: m[1:] for m in re.findall(r"^  ([A-Z]{2}):\{w:'([^']+)',wp:'([^']+)'", mapa, re.M)}
# Cor de partido vem dos tokens, no tema claro: --cor-partido-x aponta para uma --escala-y, que tem o hex.
claro = TOKENS[:TOKENS.index('[data-tema="escuro"]')]
escala = dict(re.findall(r"--(escala-[a-z0-9-]+):\s*(#[0-9a-fA-F]{6})", claro))
COR = {p.upper(): escala[e] for p, e in re.findall(r"--cor-partido-([a-z]+):\s*var\(--(escala-[a-z0-9-]+)\)", claro)}
assert len(GOV) == 27 and not {p for _, p in GOV.values()} - set(COR), "governador ou cor de partido faltando"
uf = {m[0]: tuple(map(int, m[1:])) for m in re.findall(r"(\w\w):\{a:\d+,c:\d+,v:(\d+),b:\d+,n:\d+,l:(\d+),f:(\d+)\}", mapa)}
# 445 e 353: as 29 seções do exterior apuradas por junta, que faltam na linha ZZ do mapa (conferir_numeros.py)
lula, flavio = (sum(v[i] for v in uf.values()) + junta for i, junta in ((1, 445), (2, 353)))
total = lula + flavio
assert (br(lula), br(flavio)) == ("64.256.232", "59.826.041")


def caminho(geo):
    polis = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    return "".join("M" + "L".join(f"{(x + 74) * 10:.0f} {(5.5 - y) * 10:.0f}" for x, y, *_ in anel) + "Z"
                   for p in polis for anel in p)


estados = "".join(
    f'<path d="{caminho(f["geometry"])}" fill="{COR[GOV[f["properties"]["s"]][1]]}">'
    f'<title>{f["properties"]["n"]}: {GOV[f["properties"]["s"]][0]} ({GOV[f["properties"]["s"]][1]})</title></path>'
    for f in ler("brazil-simple.json")["features"])
NOME = {"MG": "Minas Gerais", "SP": "São Paulo", "BA": "Bahia", "RJ": "Rio de Janeiro", "RS": "Rio Grande do Sul"}
linhas = "".join(
    f'<tr><th scope="row">{NOME[u]}</th><td class="l">{pc(uf[u][1], uf[u][0])}</td><td class="f">{pc(uf[u][2], uf[u][0])}</td>'
    f'<td>{br(abs(uf[u][1] - uf[u][2]))}</td></tr>' for u in NOME)


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]


def contraste(a, b):
    a, b = sorted((lum(a), lum(b)), reverse=True)
    return f"{(a + .05) / (b + .05):.2f}".replace(".", ",")


OPCOES = [("verde", "#13864e", "Verde da proposta"), ("escuro", "#0b4a2c", "Verde bem escuro"), ("tinta", "#1d1b17", "Preto (claro no fundo escuro)"),
          ("ocre", "#8a6d1c", "Ocre de hoje")]
botoes = "".join(
    f'<label><input type="radio" name="cor" id="cor-{i}" value="{h}" data-razao="{contraste("#e9e8e5" if i == "tinta" else h, COR["MDB"])}"{" checked" if not n else ""}>'
    f'<i style="background:{h}"></i>{t}</label>' for n, (i, h, t) in enumerate(OPCOES))

html = (AQUI / "amostra.modelo.html").read_text(encoding="utf-8")
for k, v in {"TOKENS": TOKENS, "ESTADOS": estados, "LINHAS": linhas, "BOTOES": botoes,
             "LP": pc(lula, total, 2), "FP": pc(flavio, total, 2), "LV": br(lula), "FV": br(flavio),
             "LW": f"{100 * lula / total:.3f}", "MDB": COR["MDB"], "RAZAO": contraste("#13864e", COR["MDB"]),
             "MARGEM": br(lula - flavio)}.items():
    html = html.replace("{{" + k + "}}", v)
assert "{{" not in html
destino = AQUI / "amostra.html"
if "--conferir" in sys.argv:
    if not destino.exists() or destino.read_text(encoding="utf-8") != html:
        sys.exit("docs/design/amostra.html está desatualizada: rode python docs/design/gerar_amostra.py")
    print("docs/design/amostra.html em dia")
else:
    destino.write_text(html, encoding="utf-8", newline="\n")
    print("docs/design/amostra.html", len(html) // 1024, "KB")
