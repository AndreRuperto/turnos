# /// script
# requires-python = ">=3.10"
# dependencies = ["duckdb>=1.2"]
# ///
"""Gera public/data/mun_gov_geo.json: governador por município, dizendo quem é cada candidato.

Vale o turno que decidiu o estado (2º turno onde houve). Formato:
  cand[UF][número] = [nome, partido]
  mun[código do IBGE] = [nº do 1º, votos, nº do 2º, votos, válidos, aptos, comparecimento, brancos, nulos]
O 1º é o mais votado NO MUNICÍPIO, que pode não ser o eleito. "Válidos" é a soma dos votos
nominais dos boletins, inclusive os que a Justiça Eleitoral anulou depois (docs/DADOS.md).
Municípios sem polígono em mun_geo.json entram como "tse:UFccccc", para os totais fecharem.

Uso:
    python build_gov_mun.py extrair --parquet dados_bu_zip/bu_2026.parquet --csv gov_mun_2026.csv
    python build_gov_mun.py montar --csv gov_mun_2026.csv
"""
import argparse
import csv
import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path

SITE = Path(__file__).resolve().parents[2] / "public"
PARTIDO = {10: "REPUBLICANOS", 11: "PP", 12: "PDT", 13: "PT", 14: "MISSÃO", 15: "MDB", 16: "PSTU", 18: "REDE",
           20: "PODE", 21: "PCB", 22: "PL", 25: "PRD", 27: "DC", 28: "PRTB", 29: "PCO", 30: "NOVO",
           33: "MOBILIZA", 36: "AGIR", 40: "PSB", 43: "PV", 44: "UNIÃO", 45: "PSDB", 50: "PSOL",
           55: "PSD", 70: "AVANTE", 77: "SOLIDARIEDADE", 80: "UP"}
CONSULTA = """COPY (
  SELECT 'voto' linha, SG_UF uf, lpad(CD_MUNICIPIO::varchar,5,'0') cd_mun, any_value(NM_MUNICIPIO) nome, NR_TURNO turno,
         CD_TIPO_VOTAVEL tipo, NR_VOTAVEL::varchar numero, any_value(NM_VOTAVEL) candidato,
         sum(QT_VOTOS)::bigint votos, NULL::bigint aptos, NULL::bigint comp
  FROM '{p}' WHERE CD_CARGO_PERGUNTA=3 GROUP BY SG_UF, CD_MUNICIPIO, NR_TURNO, CD_TIPO_VOTAVEL, NR_VOTAVEL
  UNION ALL
  SELECT 'secao', SG_UF, lpad(CD_MUNICIPIO::varchar,5,'0'), any_value(NM_MUNICIPIO), NR_TURNO, NULL, NULL, NULL, NULL,
         sum(QT_APTOS)::bigint, sum(QT_COMPARECIMENTO)::bigint
  FROM (SELECT DISTINCT SG_UF, CD_MUNICIPIO, NM_MUNICIPIO, NR_TURNO, NR_ZONA, NR_SECAO, QT_APTOS, QT_COMPARECIMENTO
        FROM '{p}' WHERE CD_CARGO_PERGUNTA=3)
  GROUP BY SG_UF, CD_MUNICIPIO, NR_TURNO
) TO '{csv}' (HEADER)"""


def norm(s):
    s = unicodedata.normalize("NFD", s)
    return re.sub(r"[^A-Z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn").upper())


def titulo(nome):
    pequenas = {"DE", "DA", "DO", "DAS", "DOS", "E"}
    return " ".join(p.lower() if i and p in pequenas else p.capitalize() for i, p in enumerate(nome.split()))


def montar(arquivo):
    mun = defaultdict(lambda: {"v": {}, "b": 0, "n": 0})
    nomes = {}
    with open(arquivo, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            m = mun[(r["uf"], r["cd_mun"], int(r["turno"]))]
            m["nome"] = r["nome"]
            if r["linha"] == "secao":
                m["aptos"], m["comp"] = int(r["aptos"]), int(r["comp"])
            elif r["tipo"] == "1":
                m["v"][r["numero"]] = int(r["votos"])
                nomes[(r["uf"], r["numero"])] = r["candidato"]
            elif r["tipo"] == "2":
                m["b"] += int(r["votos"])
            else:
                m["n"] += int(r["votos"])
    decisivo = defaultdict(int)
    for uf, _, turno in mun:
        decisivo[uf] = max(decisivo[uf], turno)

    codigo = {}
    for feat in json.loads((SITE / "data/mun_geo.json").read_text(encoding="utf-8"))["features"]:
        p = feat["properties"]
        if "n" in p:
            codigo[(p["u"], norm(p["n"]))] = p["c"]

    # os nomes que o mapa já usa para o eleito e o segundo de cada estado
    mapa = (SITE / "mapa.html").read_text(encoding="utf-8")
    do_mapa = {m[0]: m[1:] for m in re.findall(
        r"^  ([A-Z]{2}):\{w:'([^']+)',wp:'([^']+)'.*?r:'([^']+)',rp:'([^']+)'", mapa, re.M)}

    saida, cand, sem_mapa = {}, {}, []
    totais = defaultdict(lambda: defaultdict(int))
    for (uf, cd, turno), m in sorted(mun.items()):
        if turno != decisivo[uf]:
            continue
        ordem = sorted(m["v"].items(), key=lambda x: (-x[1], x[0]))
        for num, votos in ordem:
            totais[uf][num] += votos
        ordem = (ordem + [("0", 0)])[:2]
        chave = codigo.get((uf, norm(m["nome"])))
        if not chave:
            chave = f"tse:{uf}{cd}"
            sem_mapa.append(f"{uf} {m['nome']}")
        if chave in saida:
            sys.exit(f"dois municípios no código {chave}: {uf} {m['nome']}")
        saida[chave] = [int(ordem[0][0]), ordem[0][1], int(ordem[1][0]), ordem[1][1],
                        sum(m["v"].values()), m["aptos"], m["comp"], m["b"], m["n"]]
    for uf, tot in sorted(totais.items()):
        cand[uf] = {n: [titulo(nomes[(uf, n)]), PARTIDO.get(int(n), "nº " + n)] for n in sorted(tot, key=int)}
        (w, wp, r, rp), (n1, n2) = do_mapa[uf], sorted(tot, key=lambda n: -tot[n])[:2]
        for num, nome, partido in ((n1, w, wp), (n2, r, rp)):
            if cand[uf][num][1] != partido:
                sys.exit(f"{uf}: o mapa diz {nome} ({partido}), os boletins dizem {cand[uf][num]}")
            cand[uf][num][0] = nome
            print(f"{uf} {num} {nome} = {nomes[(uf, num)]}")
    linhas = ",\n".join(f'"{k}":{json.dumps(v, separators=(",", ":"))}' for k, v in sorted(saida.items()))
    texto = '{"cand":' + json.dumps(cand, ensure_ascii=False, separators=(",", ":")) + ',\n"mun":{\n' + linhas + "\n}}\n"
    (SITE / "data/mun_gov_geo.json").write_text(texto, encoding="utf-8", newline="\n")
    print(f"{len(saida)} municípios; sem polígono no mapa: {len(sem_mapa)} ({', '.join(sem_mapa)})")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("passo", choices=["extrair", "montar"])
    ap.add_argument("--parquet", default="dados_bu_zip/bu_2026.parquet")
    ap.add_argument("--csv", default="gov_mun_2026.csv")
    a = ap.parse_args()
    if a.passo == "extrair":
        import duckdb
        duckdb.connect().execute(CONSULTA.format(p=Path(a.parquet).as_posix(), csv=Path(a.csv).as_posix()))
        print("gravado", a.csv)
    else:
        montar(a.csv)


if __name__ == "__main__":
    main()
