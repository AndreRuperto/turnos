"""Fotos dos candidatos guardadas no site, em public/assets/fotos/<número do candidato>.jpg.

Vêm dos pacotes oficiais do TSE (dados abertos, fotos divulgáveis de 2026), sem recorte nem compressão.

  python scripts/fotos.py conferir            diz se falta ou sobra foto (não usa a internet)
  python scripts/fotos.py conferir --json     o mesmo, em JSON
  python scripts/fotos.py baixar              baixa os pacotes dos estados que faltam e guarda só as fotos usadas
  python scripts/fotos.py baixar --pacotes X  usa os .zip que já estão na pasta X

Sai com código 1 se faltar foto.
"""
import argparse
import json
import pathlib
import re
import sys
import tempfile
import urllib.request
import zipfile

RAIZ = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = RAIZ / "public"
FOTOS = PUBLIC / "assets" / "fotos"
PAGINAS = ["index.html", "2turno.html", "mapa.html", "analise.html", "data/politicos.json"]
URL = "https://cdn.tse.jus.br/estatistica/sead/eleicoes/eleicoes2026/fotos/foto_cand2026_{}_div.zip"
# Número do candidato no TSE em 2026: código da UF (28 = BR) + 00025 + cinco dígitos.
CANDIDATO = re.compile(r"(?<!\d)(\d{1,2})00025\d{5}(?!\d)")
UFS = ("AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO BR").split()


def ler_pagina(pagina):
    """O HTML e, quando existir, o js/pagina-<nome>.js dela."""
    texto = (PUBLIC / pagina).read_text(encoding="utf-8")
    js = PUBLIC / "js" / f"pagina-{pathlib.Path(pagina).stem}.js"
    if pagina.endswith(".html") and js.is_file():
        texto += "\n" + js.read_text(encoding="utf-8")
    return texto


def usados():
    ids = {}
    for pagina in PAGINAS:
        for m in CANDIDATO.finditer(ler_pagina(pagina)):
            ids[m[0]] = UFS[int(m[1]) - 1]
    return ids


def eh_jpeg(dados):
    return dados[:3] == b"\xff\xd8\xff" and dados.rstrip(b"\x00")[-2:] == b"\xff\xd9"


def situacao():
    ids = usados()
    no_site = {f.stem: f for f in FOTOS.glob("*.jpg")}
    return {
        "usadas": len(ids),
        "guardadas": len(no_site),
        "faltam": sorted(set(ids) - set(no_site)),
        "sobram": sorted(set(no_site) - set(ids)),
        "estragadas": sorted(i for i, f in no_site.items() if not eh_jpeg(f.read_bytes())),
    }


def baixar(pasta):
    ids = usados()
    falta = {i: uf for i, uf in ids.items() if not (FOTOS / f"{i}.jpg").exists()}
    FOTOS.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for uf in sorted(set(falta.values())):
            pacote = pathlib.Path(pasta or tmp) / f"foto_{uf}.zip"
            if not pacote.exists():
                print(f"baixando {uf}", file=sys.stderr)
                urllib.request.urlretrieve(URL.format(uf), pacote)
            with zipfile.ZipFile(pacote) as z:
                nomes = set(z.namelist())
                for i in (i for i, u in falta.items() if u == uf):
                    nome = f"F{uf}{i}_div.jpg"
                    if nome not in nomes:
                        continue
                    dados = z.read(nome)
                    if eh_jpeg(dados):
                        (FOTOS / f"{i}.jpg").write_bytes(dados)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("comando", choices=["conferir", "baixar"])
    p.add_argument("--pacotes", help="pasta com foto_<UF>.zip já baixados")
    p.add_argument("--json", action="store_true")
    a = p.parse_args()
    if a.comando == "baixar":
        baixar(a.pacotes)
    s = situacao()
    if a.json:
        print(json.dumps(s, ensure_ascii=False))
    else:
        print(f"{s['usadas']} candidatos com foto nas páginas, {s['guardadas']} fotos guardadas")
        for chave in ("faltam", "sobram", "estragadas"):
            print(f"{chave}: {len(s[chave])} {' '.join(s[chave][:10])}")
        if s["faltam"]:
            print("rode: python scripts/fotos.py baixar")
    sys.exit(1 if s["faltam"] or s["estragadas"] else 0)


if __name__ == "__main__":
    main()
