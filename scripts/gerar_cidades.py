#!/usr/bin/env python3
"""Gera data/cidades.json a partir do CSV por município (boletins de urna do TSE).

O CSV sai de scripts/bu/build_mun_turnos_parquet.py. O JSON alimenta a tabela
"Principais cidades e capitais" e os números de municípios de 2turno.html.

Regras:
  - percentual do 1º turno sobre os válidos de todos os candidatos; no 2º, só os dois;
  - rótulo pela liderança entre Lula e Flávio em cada turno: "manteve" se o mesmo lidera
    nos dois, "virou no 2T" se a liderança troca de lado;
  - empate não é liderança: município empatado no 1º turno não conta como virada.
"""
import argparse
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CSV_PADRAO = RAIZ.parent / "apuracao-urnas" / "mun_turnos.csv"

# (nome na página, UF, código do município no TSE). O nome no CSV é conferido com este.
CIDADES = [
    ("São Paulo (capital)", "SP", "71072"), ("Rio de Janeiro", "RJ", "60011"),
    ("Salvador", "BA", "38490"), ("Belo Horizonte", "MG", "41238"),
    ("Fortaleza", "CE", "13897"), ("Brasília", "DF", "97012"),
    ("Recife", "PE", "25313"), ("Curitiba", "PR", "75353"),
    ("Manaus", "AM", "02550"), ("Porto Alegre", "RS", "88013"),
    ("Belém", "PA", "04278"), ("Goiânia", "GO", "93734"),
    ("São Luís", "MA", "09210"), ("Macapá", "AP", "06050"),
    ("Aracaju", "SE", "31054"), ("Guarulhos", "SP", "64777"),
    ("Campinas", "SP", "62910"), ("São Gonçalo", "RJ", "58971"),
    ("Duque de Caxias", "RJ", "58335"), ("Osasco", "SP", "67890"),
]
CAPITAIS = {
    "AC": "RIO BRANCO", "AL": "MACEIÓ", "AM": "MANAUS", "AP": "MACAPÁ", "BA": "SALVADOR",
    "CE": "FORTALEZA", "DF": "BRASÍLIA", "ES": "VITÓRIA", "GO": "GOIÂNIA", "MA": "SÃO LUÍS",
    "MG": "BELO HORIZONTE", "MS": "CAMPO GRANDE", "MT": "CUIABÁ", "PA": "BELÉM",
    "PB": "JOÃO PESSOA", "PE": "RECIFE", "PI": "TERESINA", "PR": "CURITIBA",
    "RJ": "RIO DE JANEIRO", "RN": "NATAL", "RO": "PORTO VELHO", "RR": "BOA VISTA",
    "RS": "PORTO ALEGRE", "SC": "FLORIANÓPOLIS", "SE": "ARACAJU", "SP": "SÃO PAULO", "TO": "PALMAS",
}
REGIOES = {"Centro-Oeste": {"DF", "GO", "MS", "MT"}, "Sul": {"PR", "RS", "SC"}}


def lider(lula, flavio):
    return "Lula" if lula > flavio else "Flávio" if flavio > lula else None


def rotulo(lula_1t, flavio_1t, lula_2t, flavio_2t):
    antes, depois = lider(lula_1t, flavio_1t), lider(lula_2t, flavio_2t)
    if depois is None:
        return "Empate no 2T"
    if antes is None:
        return f"{depois} desempatou no 2T"
    return f"{depois} manteve" if antes == depois else f"{depois} virou no 2T"


def pct(votos, validos):
    return round(100 * votos / validos, 2)


def ler_csv(caminho):
    """{(UF, código): município}, sem o exterior."""
    muns = {}
    with open(caminho, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            if r["uf"].upper() == "ZZ":
                continue
            validos = {t: sum(int(q) for c, q in r.items() if re.fullmatch(rf"v\d+_{t}", c))
                       for t in ("1t", "2t")}
            muns[r["uf"].upper(), r["cd_mun"]] = {
                "nome_tse": r["nome"],
                "lula_1t": int(r["v13_1t"]), "flavio_1t": int(r["v22_1t"]), "validos_1t": validos["1t"],
                "lula_2t": int(r["v13_2t"]), "flavio_2t": int(r["v22_2t"]), "validos_2t": validos["2t"],
            }
    return muns


def monta(muns):
    votos = lambda m: (m["lula_1t"], m["flavio_1t"], m["lula_2t"], m["flavio_2t"])
    cidades = []
    for nome, uf, cod in CIDADES:
        m = muns.get((uf, cod))
        esperado = nome.replace(" (capital)", "").upper()
        if m is None or m["nome_tse"] != esperado:
            raise ValueError(f"{nome}/{uf}: o código {cod} no CSV é {m and m['nome_tse']}")
        cidades.append({
            "nome": nome, "uf": uf, "cd_mun": cod,
            **{k: m[k] for k in ("lula_1t", "flavio_1t", "validos_1t", "lula_2t", "flavio_2t", "validos_2t")},
            "pct_lula_1t": pct(m["lula_1t"], m["validos_1t"]), "pct_lula_2t": pct(m["lula_2t"], m["validos_2t"]),
            "pct_flavio_1t": pct(m["flavio_1t"], m["validos_1t"]), "pct_flavio_2t": pct(m["flavio_2t"], m["validos_2t"]),
            "resultado": rotulo(*votos(m)),
        })

    def cresceu(m):  # Lula, em % dos válidos, comparado em inteiros
        return m["lula_2t"] * m["validos_1t"] > m["lula_1t"] * m["validos_2t"]

    def vence(itens, turno):
        return sum(m[f"lula_{turno}"] > m[f"flavio_{turno}"] for _, m in itens)

    todos = list(muns.items())
    rot = [rotulo(*votos(m)) for _, m in todos]
    capitais = {uf: m for (uf, _), m in todos if CAPITAIS[uf] == m["nome_tse"]}
    parana = [m for (uf, _), m in todos if uf == "PR"]
    return {
        "fonte": "Boletins de urna do TSE, por município (scripts/gerar_cidades.py). Sem o exterior.",
        "cidades": cidades,
        "municipios": {
            "total": len(todos),
            "lula_venceu_1t": vence(todos, "1t"), "lula_venceu_2t": vence(todos, "2t"),
            "flavio_venceu_2t": sum(m["flavio_2t"] > m["lula_2t"] for _, m in todos),
            "empate_1t": sum(m["flavio_1t"] == m["lula_1t"] for _, m in todos),
            "empate_2t": sum(m["flavio_2t"] == m["lula_2t"] for _, m in todos),
            "lula_virou": rot.count("Lula virou no 2T"), "flavio_virou": rot.count("Flávio virou no 2T"),
            "parana_total": len(parana), "parana_lula_cresceu": sum(map(cresceu, parana)),
            "lula_venceu_por_regiao": {
                nome: {t: vence([x for x in todos if x[0][0] in ufs], t) for t in ("1t", "2t")}
                for nome, ufs in REGIOES.items()},
        },
        "capitais": {
            "total": len(capitais), "lula_cresceu": sum(map(cresceu, capitais.values())),
            "lula_virou": sorted(m["nome_tse"] for m in capitais.values() if rotulo(*votos(m)) == "Lula virou no 2T"),
        },
    }


def main():
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="exemplos:\n  python scripts/gerar_cidades.py\n"
               "  python scripts/gerar_cidades.py --csv C:/projetos/apuracao-urnas/mun_turnos.csv --json\n\n"
               "código de saída: 0 se gerou, 2 se o CSV faltar ou não servir")
    ap.add_argument("--csv", type=Path, default=CSV_PADRAO, help="CSV por município (padrão: ../apuracao-urnas/mun_turnos.csv)")
    pasta = RAIZ / "public" if (RAIZ / "public" / "index.html").exists() else RAIZ
    ap.add_argument("--saida", type=Path, default=pasta / "data" / "cidades.json", help="arquivo a gravar (padrão: data/cidades.json)")
    ap.add_argument("--json", action="store_true", help="resumo em JSON na saída")
    args = ap.parse_args()
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")

    if not args.csv.is_file():
        print(f"CSV não encontrado: {args.csv}. Gere com scripts/bu/build_mun_turnos_parquet.py "
              "ou passe o caminho em --csv.", file=sys.stderr)
        return 2
    try:
        r = monta(ler_csv(args.csv))
    except (KeyError, ValueError) as e:
        print(f"O CSV não serve: {e}", file=sys.stderr)
        return 2

    conteudo = (json.dumps(r, ensure_ascii=False, indent=1) + "\n").encode("utf-8")
    # O git no Windows pode gravar o arquivo com CRLF; isso não conta como mudança.
    antes = args.saida.read_bytes().replace(b"\r\n", b"\n") if args.saida.exists() else None
    if conteudo != antes:
        args.saida.write_bytes(conteudo)
    resumo = {"arquivo": str(args.saida), "alterado": conteudo != antes,
              "sha256": hashlib.sha256(args.saida.read_bytes()).hexdigest(),
              "cidades": len(r["cidades"]), "municipios": r["municipios"], "capitais": r["capitais"]}
    if args.json:
        print(json.dumps(resumo, ensure_ascii=False, indent=2))
    else:
        print(f"{'Gravado' if resumo['alterado'] else 'Sem mudança'}: {args.saida} ({len(r['cidades'])} cidades)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
