#!/usr/bin/env python3
"""Confere os números escritos à mão nas páginas contra os boletins de urna (BU) do TSE.

Lê data/turnos_data.json e compara com index.html, 2turno.html e mapa.html:
  - totais nacionais de presidente nos dois turnos, e as contas que saem deles;
  - todo número com 7 dígitos ou mais (votos) que aparece nas três páginas;
  - listas por UF dentro dos scripts (CRESC, PRES, PRES2, GOV, RUN, GOV2, D_UF);
  - percentuais por UF e por região citados no texto;
  - data/cidades.json (percentuais, rótulos e, se o CSV por município existir ao lado do
    repositório, os votos) e as frases que citam cidades e municípios;
  - no 2turno.html, governadores e partidos contra os boletins; 2022, abstenção desde 2006,
    pesquisas e Câmara contra scripts/referencias_2t.json, que guarda a fonte de cada valor;
  - data/mun_gov_geo.json: as somas dos municípios contra os totais de governador por UF;
  - senadores eleitos (SEN) contra data/politicos.json e scripts/referencias_senado.json;
  - pesquisas do 2º turno da analise.html contra scripts/referencias_2t.json;
  - a lista de municípios que mais mudaram contra o CSV por município, quando ele existe.

Tolerância: 0,01 ponto em percentual e zero em contagem de votos. Número
arredondado no texto ("10,38 milhões") tem que ser o arredondamento certo.

Cada página é lida junto com o js/pagina-<nome>.js dela, quando esse arquivo existe.

Uma regra que não acha mais o seu trecho também conta como divergência: se a frase
mudou, a regra muda junto, senão o número deixa de ser conferido sem ninguém notar.
"""
import argparse
import csv
import importlib.util
import json
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TOL_PCT = 0.01

# No turnos_data.json o exterior fica separado das 27 UFs (docs/DADOS.md, seção 6, item 2). O total
# nacional inclui o exterior, que vem destas somas das linhas ZZ de mun_turnos.csv, gerado por
# scripts/bu/build_mun_turnos_parquet.py. conferir_base() cruza estes valores com o
# transferencia.json, o zz_data.json e o próprio turnos_data.json, para um erro de digitação aqui não passar.
EXTERIOR = {
    "pres_1t": {
        "votos": {"13": 157385, "22": 143900, "55": 4708, "70": 9734, "14": 8580, "28": 123,
                  "30": 3329, "80": 1053, "27": 825, "16": 373, "21": 421, "35": 373, "29": 199},
        "brancos": 5816, "nulos": 4945, "aptos": 916009, "comp": 341764,
    },
    "pres_2t": {
        "votos": {"13": 200154, "22": 171497},
        "brancos": 4675, "nulos": 5117, "aptos": 916158, "comp": 381443,
    },
}
# As 29 seções do exterior apuradas por junta no 2º turno, que faltam no mapa.
JUNTA_2T = {"13": 445, "22": 353}

REGIOES = {
    "Norte": "ac am ap pa ro rr to", "Nordeste": "al ba ce ma pb pe pi rn se",
    "Centro-Oeste": "df go ms mt", "Sudeste": "es mg rj sp", "Sul": "pr rs sc",
}

# Países da América Latina com voto no 2º turno (texto da seção do exterior no 2turno.html).
AMERICA_LATINA = """Argentina,Bolívia,Chile,Colômbia,Costa Rica,Cuba,Equador,El Salvador,Guatemala,Haiti,Honduras,
México,Nicarágua,Panamá,Paraguai,Peru,República Dominicana,Uruguai,Venezuela""".replace("\n", "").split(",")

# O que está nas páginas e este script não tem como conferir com os dados do repositório.
NAO_CONFERIDOS = [
    ("2turno.html", "DataTrends: faixas de 35 a 59 anos e renda, sem segunda fonte"),
    ("2turno.html", "linha do tempo, jurídico, economia e vagas no STF: textos lidos nas fontes em 26/12/2026; a trava só cobre debates, parcial das 19h24, diplomação e dívida"),
    ("index.html", "Câmara e assembleias: não estão no turnos_data.json"),
    ("analise.html", "pesquisas do 1º turno: sem referência guardada"),
]
# Governador, 1º turno: números cujos votos a Justiça Eleitoral anulou. Estão nos boletins, mas não
# entram nos votos válidos do TSE. RJ: 10 é Garotinho, anulado em 08/10/2026 (conta refeita em 10/10).
GOV_ANULADOS = {"DF": ["55"], "PB": ["27"], "RJ": ["10"], "RN": ["50"], "SE": ["22", "45"], "SP": ["29"], "TO": ["35"]}
# Votos de deputados citados no texto do index.html, fora do turnos_data.json.
VOTOS_FORA_DA_BASE = {"index.html": {3038185, 1956238, 3119318}}


def num(texto):
    """'56.104.503' -> 56104503.0; '47,03' -> 47.03"""
    return float(texto.replace(".", "").replace(",", "."))


def br(valor, casas=0):
    s = f"{valor:,.{casas}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")



class Base:
    """Números certos, calculados a partir dos boletins."""

    def __init__(self, dados):
        self.d = dados
        self.nac = {t: self._nacional(t) for t in ("pres_1t", "pres_2t")}

    def _nacional(self, turno):
        ext = EXTERIOR[turno]
        tot = {"votos": dict(ext["votos"])}
        for campo in ("brancos", "nulos", "aptos", "comp"):
            tot[campo] = ext[campo] + sum(u[campo] for u in self.d[turno].values())
        for uf in self.d[turno].values():
            for n, q in uf["votos"].items():
                tot["votos"][n] = tot["votos"].get(n, 0) + q
        tot["validos"] = sum(tot["votos"].values())
        return tot

    def pct(self, turno, uf, numero):
        v = self.d[turno][uf.lower()]["votos"]
        return 100 * v.get(str(numero), 0) / sum(v.values())

    def votos(self, turno, uf, numero):
        return self.d[turno][uf.lower()]["votos"].get(str(numero), 0)

    def regiao(self, turno, nome):
        ufs = REGIOES[nome].split()
        lula = sum(self.votos(turno, u, 13) for u in ufs)
        flavio = sum(self.votos(turno, u, 22) for u in ufs)
        validos = sum(sum(self.d[turno][u]["votos"].values()) for u in ufs)
        return {"margem": lula - flavio, "13": 100 * lula / validos, "22": 100 * flavio / validos}


class Conferidor:
    def __init__(self, pasta, base):
        self.pasta, self.b = pasta, base
        self.itens, self.conferidos = [], 0
        self.csv = None
        self.txt, self.scripts = {}, {}
        for a in ("index.html", "2turno.html", "mapa.html", "analise.html"):
            self.txt[a] = (pasta / a).read_text(encoding="utf-8")
            # As linhas de boletim (<div><dt>rótulo</dt><dd>número</dd></div>) e o <th scope="row"> são lidos
            # no formato antigo (cartão de número e <td>), para as regras abaixo valerem nos dois.
            self.txt[a] = re.sub(r'<div><dt>([^<]*)</dt><dd(?: class="([lf])")?>([^<]*)</dd></div>',
                                 lambda m: f'<div class="num{" " + m[2] if m[2] else ""}">{m[3]}</div><div class="lbl">{m[1]}</div>',
                                 self.txt[a])
            self.txt[a] = re.sub(r'<th scope="row">([^<]*)</th>', r'<td>\1</td>', self.txt[a])
            js = f"js/pagina-{Path(a).stem}.js"
            if (pasta / js).is_file():
                # posição onde o script começa no texto juntado, para apontar o arquivo e a linha certos
                self.scripts[a] = (len(self.txt[a]) + 1, js)
                self.txt[a] += "\n" + (pasta / js).read_text(encoding="utf-8")

    def linha(self, arq, pos):
        """(arquivo, linha) de uma posição do texto da página."""
        corte, js = self.scripts.get(arq, (None, None))
        if corte is not None and pos >= corte:
            return js, self.txt[arq].count("\n", corte, pos) + 1
        return arq, self.txt[arq].count("\n", 0, pos) + 1

    def item(self, arq, linha, campo, pagina, dados, **extra):
        if isinstance(linha, tuple):
            arq, linha = linha
        self.itens.append({"arquivo": arq, "linha": linha, "campo": campo,
                           "valor_pagina": pagina, "valor_dados": dados, **extra})

    def compara(self, arq, pos, campo, texto, certo, tipo, **extra):
        """tipo: 'votos' (exato), 'pct' (0,01), 'ponto' (percentual com ponto decimal, nos
        scripts da página) ou o divisor de um número arredondado no texto (ex.: 1e6)."""
        self.conferidos += 1
        if tipo == "ponto":
            texto, tipo = texto.replace(".", ","), "pct"
        valor = num(texto)
        if tipo == "votos":
            ok, mostra = valor == certo, br(certo)
        elif tipo == "pct":
            ok, mostra = abs(valor - certo) <= TOL_PCT + 1e-9, br(certo, 2)
            extra["diferenca"] = round(valor - certo, 2)
        else:
            casas = len(texto.split(",")[1]) if "," in texto else 0
            certo = certo / tipo
            ok, mostra = abs(valor - certo) <= 0.5 * 10 ** -casas + 1e-9, br(certo, casas)
        if not ok:
            self.item(arq, self.linha(arq, pos), campo, texto, mostra, **extra)

    def regra(self, arq, campo, padrao, *esperados):
        """Cada grupo do padrão é comparado com o (valor, tipo) da mesma posição."""
        achou = False
        for m in re.finditer(padrao, self.txt[arq]):
            achou = True
            for i, (certo, tipo) in enumerate(esperados, 1):
                self.compara(arq, m.start(i), campo, m.group(i), certo, tipo)
        if not achou:
            self.item(arq, None, campo, "trecho não encontrado", "atualize a regra no script")

    def bloco(self, arq, inicio, fim):
        t = self.txt[arq]
        i = t.find(inicio)
        return (None, "") if i < 0 else (i, t[i:t.index(fim, i)])

    # ---------------------------------------------------------------- checagens

    def base_externa(self):
        """O bloco EXTERIOR deste script fecha com os outros JSONs do repositório?"""
        ler = lambda n: json.loads((self.pasta / "data" / n).read_text(encoding="utf-8"))
        n1, n2 = self.b.nac["pres_1t"], self.b.nac["pres_2t"]
        modelo = ler("transferencia.json")["model_a2"]
        pares = [(f"votos do {k} no 1º turno", n1["votos"][k], v["votes_total"])
                 for k, v in modelo.items() if k.isdigit()]
        pares += [
            ("queda dos brancos", n1["brancos"] - n2["brancos"], modelo["brancos"]["votes_total"]),
            ("queda dos nulos", n1["nulos"] - n2["nulos"], modelo["nulos"]["votes_total"]),
            ("aumento do comparecimento", n2["comp"] - n1["comp"],
             modelo["novos_eleitores"]["votes_total"]),
        ]
        for turno, certo in EXTERIOR.items():
            la = self.b.d["exterior"][turno]
            pares += [(f"exterior, {turno}, {c}", certo[c], la[c]) for c in ("brancos", "nulos", "aptos", "comp")]
            pares += [(f"exterior, {turno}, votos do {k}", v, la["votos"].get(k)) for k, v in certo["votos"].items()]
        for p in ler("politicos.json").values():
            if p["cargo"] == "presidente" and p["resultado"]:
                pares.append((f"politicos.json, votos de {p['nome']}", n1["votos"][str(p["numero"])],
                              p["resultado"]["votos"]))
        self.fichas_2t(ler("politicos.json"), "politicos.json", pares)
        js = (self.pasta / "data" / "politicos.js").read_text(encoding="utf-8")
        self.fichas_2t(json.loads(js[js.index("{"):js.rindex("}") + 1]), "politicos.js", pares)
        cidades = ler("zz_data.json")
        for k, i in (("13", 2), ("22", 3)):
            pares.append((f"exterior, 2º turno, {k}: zz_data.json + seções de junta",
                          EXTERIOR["pres_2t"]["votos"][k],
                          sum(c["d"][i] for c in cidades) + JUNTA_2T[k]))
        for turno in ("pres_1t", "pres_2t"):
            n = self.b.nac[turno]
            pares.append((f"{turno}: válidos + brancos + nulos = comparecimento",
                          n["validos"] + n["brancos"] + n["nulos"], n["comp"]))
        for campo, aqui, la in pares:
            self.conferidos += 1
            if aqui != la:
                self.item("scripts/conferir_numeros.py", None, "base: " + campo, br(aqui), br(la or 0))

    def fichas_2t(self, fichas, arq, pares):
        """Todo finalista do 2º turno mostra os votos dele na ficha, e só eles."""
        certos = {("BR", k): v for k, v in self.b.nac["pres_2t"]["votos"].items()}
        for uf, u in self.b.d["gov_2t"].items():
            certos.update({(uf.upper(), k): v for k, v in u["votos"].items()})
        grupos = {}
        # RJ: a nota da ficha de Paes explica a anulação dos votos do 10 (Garotinho)
        rj = self.b.d["gov_1t"]["rj"]["votos"]
        antes, depois = sum(rj.values()), sum(rj.values()) - rj["10"]
        nota = fichas["190002543380"]["resultado"].get("nota", "")
        for nome, v in (("Ruas antes", rj["22"] / antes), ("Ruas depois", rj["22"] / depois), ("Paes depois", rj["55"] / depois)):
            texto = f"{100 * v:.2f}%".replace(".", ",")
            pares.append((f"{arq}, nota do RJ diz {texto} ({nome}; 1 = sim)", 1, int(texto in nota)))
        for p in fichas.values():
            if p["cargo"] not in ("presidente", "governador"):
                continue
            chave, r = (p["estado"], str(p["numero"])), p.get("resultado2t") or {}
            votos = certos.pop(chave, None)
            if votos is None and not r:
                continue
            pares.append((f"{arq}, 2º turno de {p['nome']}", votos or 0, r.get("votos")))
            grupos.setdefault(chave[0], []).append((votos or 0, r, p["nome"]))
        pares.append((f"{arq}, finalistas sem ficha", 0, len(certos)))
        for lista in grupos.values():
            total, maior = sum(v for v, _, _ in lista), max(v for v, _, _ in lista)
            for v, r, nome in lista:
                pares.append((f"{arq}, % em centésimos de {nome} no 2º turno",
                              round(10000 * v / total) if total else 0, round(100 * (r.get("pct") or 0))))
                pares.append((f"{arq}, {nome} eleito no 2º turno (1 = sim)", int(v == maior),
                              int(r.get("situacao") == "Eleito")))

    def votos_grandes(self):
        """Todo número de 7 dígitos ou mais tem que existir na base."""
        n1, n2 = self.b.nac["pres_1t"], self.b.nac["pres_2t"]
        fora = n1["validos"] - n1["votos"]["13"] - n1["votos"]["22"]
        certos = set(n1["votos"].values()) | set(n2["votos"].values())
        certos |= {n["brancos"] for n in (n1, n2)} | {n["nulos"] for n in (n1, n2)}
        certos |= {n["brancos"] + n["nulos"] for n in (n1, n2)}
        # O TSE anulou os votos do 28; a página inicial os conta como nulos.
        certos.add(n1["nulos"] + n1["votos"]["28"])
        certos |= {
            fora, n2["validos"] - n1["validos"], fora + n2["validos"] - n1["validos"],
            n2["votos"]["13"] - n1["votos"]["13"], n2["votos"]["22"] - n1["votos"]["22"],
            sum(n1["votos"][k] for k in ("70", "14", "55", "30")),
        }
        for arq, t in self.txt.items():
            for m in re.finditer(r"(?<![\d.,])\d{1,3}(?:\.\d{3}){2,}(?![\d.]\d)", t):
                v = int(num(m.group()))
                if v in VOTOS_FORA_DA_BASE.get(arq, ()):
                    continue
                self.conferidos += 1
                if v not in certos:
                    perto = min(certos, key=lambda c: abs(c - v))
                    self.item(arq, self.linha(arq, m.start()), "votos (total nacional)",
                              m.group(), br(perto) + " (valor mais próximo na base)")

    def nacionais(self):
        n1, n2 = self.b.nac["pres_1t"], self.b.nac["pres_2t"]
        p = lambda n, k: (100 * n["votos"][k] / n["validos"], "pct")
        l1, f1, l2, f2 = p(n1, "13"), p(n1, "22"), p(n2, "13"), p(n2, "22")
        demais = (100 - l1[0] - f1[0], "pct")
        mi = 1e6
        gl, gf = n2["votos"]["13"] - n1["votos"]["13"], n2["votos"]["22"] - n1["votos"]["22"]
        margem1 = n1["votos"]["22"] - n1["votos"]["13"]
        margem2 = n2["votos"]["13"] - n2["votos"]["22"]
        abst = lambda n: (100 * (n["aptos"] - n["comp"]) / n["aptos"], "pct")

        a = "index.html"
        self.regra(a, "Flávio 1T, cartão", r'<div class="num f">([\d,]+)%', f1)
        self.regra(a, "Lula 1T, cartão", r'<div class="num l">([\d,]+)%', l1)
        self.regra(a, "barra 1T", r"Votos válidos: Flávio ([\d,]+)%, Lula ([\d,]+)%, demais ([\d,]+)%",
                   f1, l1, demais)
        self.regra(a, "legenda 1T",
                   r"Flávio ([\d,]+)%</span>\s*<span><i[^>]*></i>Lula ([\d,]+)%</span>\s*"
                   r"<span><i[^>]*></i>Demais ([\d,]+)%", f1, l1, demais)
        self.regra(a, "tabela 1T, Flávio", r'<td>Flávio Bolsonaro</td>.*?<td class="n">([\d,]+)</td>', f1)
        self.regra(a, "tabela 1T, Lula", r'<td>Lula</td>.*?<td class="n">([\d,]+)</td>', l1)
        self.regra(a, "ressalva Lula 1T", r"53\.\d{3}\.\d{3}, ([\d,]+)%\)", l1)
        self.regra(a, "abstenção e comparecimento 1T",
                   r'"num">([\d,]+)%</div><div class="lbl">Abstenção \(comparecimento de ([\d,]+)%',
                   abst(n1), (100 - abst(n1)[0], "pct"))
        larg = list(re.finditer(r"width:([\d.]+)%;background:var\(--(flavio|lula|neutral)\)", self.txt[a]))
        for m in larg[:3]:
            certo = {"flavio": f1, "lula": l1, "neutral": demais}[m.group(2)][0]
            self.compara(a, m.start(), "largura da barra 1T", m.group(1), certo, "ponto")

        a = "2turno.html"
        self.regra(a, "Lula 2T", r"(?:foi reeleito com|</i>Lula|TSE confirma: Lula) ([\d,]+)%", l2)
        self.regra(a, "Flávio 2T", r"contra (48,\d\d)% de Flávio", f2)
        self.regra(a, "1T no texto da comparação",
                   r"liderou com ([\d,]+)% dos votos válidos \([\d.]+ votos\) contra ([\d,]+)% de Lula "
                   r"\([\d.]+ votos\), uma vantagem de ([\d,]+) milhões", f1, l1, (margem1, mi))
        self.regra(a, "salto de Lula", r"um salto de ([\d,]+) milhões", (gl, mi))
        self.regra(a, "crescimento de Flávio", r"Flávio cresceu ([\d,]+) milhões", (gf, mi))
        self.regra(a, "ganho de Lula, cartões", r'>([\d,]+)M</div>\s*<div class="lbl">Votos que Lula ganhou', (gl, mi))
        self.regra(a, "ganho de Flávio, cartão", r'>([\d,]+)M</div>\s*<div class="lbl">Votos que Flávio ganhou', (gf, mi))
        self.regra(a, "margem 2T", r"([\d,]+)M</div><div class=\"lbl\">Margem de vitória", (margem2, mi))
        self.regra(a, "margem 2T no texto", r"[Mm]argem (?:de|se inverteu para|foi de [\d,]+ pontos \() ?([\d,]+) milhões", (margem2, mi))
        self.regra(a, "parte do ganho líquido", r"≈ (7\d,\d\d)%", (100 * gl / (gl + gf), "pct"))
        self.regra(a, "parte do ganho líquido", r"≈ (2\d,\d\d)%", (100 * gf / (gl + gf), "pct"))
        self.regra(a, "abstenção 1T e 2T", r"([\d,]+)% → ([\d,]+)%</div><div class=\"lbl\">Abstenção", abst(n1), abst(n2))
        for campo, nome in (("brancos", "Votos brancos"), ("nulos", "Votos nulos")):
            self.regra(a, nome, r"([\d,]+)% → ([\d,]+)%</div><div class=\"lbl\">" + nome,
                       (100 * n1[campo] / n1["comp"], "pct"), (100 * n2[campo] / n2["comp"], "pct"))
        self.regra(a, "comparecimento", r"de ([\d,]+) milhões para ([\d,]+) milhões de eleitores",
                   (n1["comp"], mi), (n2["comp"], mi))
        self.regra(a, "válidos a mais", r"válidos cresceu ([\d,]+) milhões", (n2["validos"] - n1["validos"], mi))
        self.regra(a, "comparecimento e aptos no exterior",
                   r"No exterior, ([\d.]+) brasileiros votaram para presidente no 2º turno, de ([\d.]+) eleitores aptos",
                   (EXTERIOR["pres_2t"]["comp"], "votos"), (EXTERIOR["pres_2t"]["aptos"], "votos"))
        ext = EXTERIOR["pres_2t"]["votos"]
        self.regra(a, "Lula no exterior", r"([\d,]+)%</div><div class=\"lbl\">Lula no exterior",
                   (100 * ext["13"] / sum(ext.values()), "pct"))

        a = "mapa.html"
        self.regra(a, "Lula 2T", r'<div class="p">([\d,]+)%</div>[^<]*<div class="n">LULA', l2)
        self.regra(a, "Flávio 2T", r'<div class="p">([\d,]+)%</div>[^<]*<div class="n">F\. BOLSONARO', f2)

    def exterior_por_pais(self, caminho_csv):
        """exterior_paises.json diz de que país é cada cidade do exterior, com a soma dos boletins."""
        a, certo = "2turno.html", EXTERIOR["pres_2t"]["votos"]
        paises = json.loads((RAIZ / "scripts" / "exterior_paises.json").read_text(encoding="utf-8"))
        for k in ("13", "22"):
            self.igual("exterior_paises.json", f"soma do {k}", sum(p[k] for p in paises.values()), certo[k])
        codigos = [c for p in paises.values() for c in p["cidades"]]
        self.igual("exterior_paises.json", "cidades, sem repetir", len(set(codigos)), self.b.d["exterior"]["pres_2t"]["cidades"])
        self.igual("exterior_paises.json", "cidades repetidas", len(codigos) - len(set(codigos)), 0)
        if caminho_csv.exists():
            with caminho_csv.open(encoding="utf-8") as arq:
                zz = {l["cd_mun"]: l for l in csv.DictReader(arq) if l["uf"] == "ZZ"}
            for nome, p in paises.items():
                for k in ("13", "22"):
                    soma = sum(int(zz[c][f"v{k}_2t"]) for c in p["cidades"] if c in zz)
                    self.igual("exterior_paises.json", f"{nome}, votos do {k}", p[k], soma)

        lula = sum(p["13"] > p["22"] for p in paises.values())
        flavio = sum(p["22"] > p["13"] for p in paises.values())
        self.regra(a, "países com Lula na frente", r"liderando em (\d+) países", (lula, "votos"))
        self.regra(a, "países com Flávio na frente", r"Flávio venceu em (\d+), com destaque", (flavio, "votos"))
        self.regra(a, "países nos cartões", r"no exterior \((\d+) países e territórios\)</div></div>\s*<div[^>]*><div[^>]*>[\d,]+%</div><div[^>]*>Flávio no exterior \((\d+) países",
                   (lula, "votos"), (flavio, "votos"))
        self.regra(a, "Flávio no exterior", r"([\d,]+)%</div><div class=\"lbl\">Flávio no exterior",
                   (100 * certo["22"] / sum(certo.values()), "pct"))
        self.regra(a, "América Latina", r"Flávio venceu em (\d+) dos (\d+) países da América Latina",
                   (sum(paises[p]["22"] > paises[p]["13"] for p in AMERICA_LATINA), "votos"), (len(AMERICA_LATINA), "votos"))
        ini, corpo = self.bloco(a, "<h3>Destaques por país</h3>", "</table>")
        linhas = list(re.finditer(r"<tr><td>([^<]+)</td><td class=\"n\">([\d,]+)%</td><td class=\"n\">([\d,]+)%</td><td>.*?>(\w+)</span>", corpo))
        self.igual(a, "destaques por país, linhas", len(linhas), corpo.count("<tr><td>"))
        for m in linhas:
            p = paises.get(m[1])
            if not p:
                self.item(a, self.linha(a, ini + m.start()), "país da tabela", m[1], "nome que está em scripts/exterior_paises.json")
                continue
            for i, k in ((2, "13"), (3, "22")):
                self.compara(a, ini + m.start(), f"{m[1]}, {k} %", m[i], 100 * p[k] / (p["13"] + p["22"]), "pct")
            self.igual(a, f"{m[1]}, vencedor", m[4], "Lula" if p["13"] > p["22"] else "Flávio")
        for rotulo, nome in (("EUA", "Estados Unidos"), ("Japão", "Japão"), ("Israel", "Israel")):
            p = paises[nome]
            self.regra(a, f"{nome} no texto", rotulo + r" \(([\d,]+)%\)", (100 * p["22"] / (p["13"] + p["22"]), "pct"))

    def texto_por_uf(self):
        b, a = self.b, "2turno.html"
        pc = lambda t, u, k: (b.pct(t, u, k), "pct")
        mg1 = b.pct("pres_1t", "MG", 22) - b.pct("pres_1t", "MG", 13)
        mg2 = b.pct("pres_2t", "MG", 13) - b.pct("pres_2t", "MG", 22)
        self.regra(a, "MG, vantagem de Flávio no 1T e de Lula no 2T",
                   r"desvantagem de ([\d,]+) pontos em uma vitória apertada de ([\d,]+) ponto, com ([\d,]+)% contra ([\d,]+)%",
                   (mg1, 1), (mg2, "pct"), pc("pres_2t", "MG", 13), pc("pres_2t", "MG", 22))
        self.regra(a, "MG, nota do mapa",
                   r"Flávio tinha ([\d,]+)% contra ([\d,]+)% de Lula.*?virou com ([\d,]+)% contra ([\d,]+)%, uma diferença de apenas ([\d.]+) votos",
                   pc("pres_1t", "MG", 22), pc("pres_1t", "MG", 13), pc("pres_2t", "MG", 13), pc("pres_2t", "MG", 22),
                   (b.votos("pres_2t", "MG", 13) - b.votos("pres_2t", "MG", 22), "votos"))
        cresc = lambda u: b.pct("pres_2t", u, 13) - b.pct("pres_1t", u, 13)
        maior = max(b.d["pres_1t"], key=cresc)
        self.regra(a, f"maior avanço de Lula ({maior.upper()})", r"foi em Goiás \(\+([\d,]+) pp\)", (cresc(maior), "pct"))
        self.regra(a, "SP, ganho de Lula", r"São Paulo gerou o maior ganho: \+([\d,]+) milhões",
                   (b.votos("pres_2t", "SP", 13) - b.votos("pres_1t", "SP", 13), 1e6))
        self.regra(a, "PR, Lula", r"Paraná entre os turnos, subindo de ([\d,]+)% para ([\d,]+)%",
                   pc("pres_1t", "PR", 13), pc("pres_2t", "PR", 13))
        self.regra(a, "vantagem no Nordeste", r"saltou de ([\d,]+) milhões para ([\d,]+) milhões",
                   (b.regiao("pres_1t", "Nordeste")["margem"], 1e6), (b.regiao("pres_2t", "Nordeste")["margem"], 1e6))
        for nome in REGIOES:
            quem = max(("13", "22"), key=lambda k: b.regiao("pres_2t", nome)[k])
            self.regra(a, "região " + nome, rf"<h3>{nome}</h3><div class=\"num [lf]\">(?:Lula|Flávio) ([\d,]+)%",
                       (b.regiao("pres_2t", nome)[quem], "pct"))

        a = "index.html"
        self.regra(a, "AP, empate técnico", r"AP, empate técnico \(Lula ([\d,]+)% e Flávio ([\d,]+)%",
                   pc("pres_1t", "AP", 13), pc("pres_1t", "AP", 22))
        self.regra(a, "MG, ressalva", r"Minas Gerais na Presidência:.*?Flávio com ([\d,]+)%", pc("pres_1t", "MG", 22))

    def listas_por_uf(self):
        b = self.b
        # CRESC: [UF, Lula1T, Lula2T, Flávio1T, Flávio2T], se ainda estiver digitada.
        a = "2turno.html"
        ini, corpo = self.bloco(a, "var CRESC", ";")
        for m in re.finditer(r"\['(\w\w)',([\d.]+),([\d.]+),([\d.]+),([\d.]+)\]", corpo):
            cols = (("Lula 1T", "pres_1t", 13), ("Lula 2T", "pres_2t", 13),
                    ("Flávio 1T", "pres_1t", 22), ("Flávio 2T", "pres_2t", 22))
            for i, (nome, t, k) in enumerate(cols, 2):
                self.compara(a, ini + m.start(), f"CRESC {m[1]} {nome}", m[i], b.pct(t, m[1], k), "ponto",
                           lista="CRESC", uf=m[1])

        # Mapas por UF: vencedor e percentual (e votos, no 1º turno).
        for a, nome, turno in (("index.html", "PRES", "pres_1t"), ("2turno.html", "PRES2", "pres_2t")):
            ini, corpo = self.bloco(a, f"var {nome} =", "};")
            ufs = set()
            for m in re.finditer(r"(\w\w):\['([FL])',([\d.]+)(?:,(\d+))?\]", corpo):
                ufs.add(m[1])
                pos, k = ini + m.start(), {"F": 22, "L": 13}[m[2]]
                if b.votos(turno, m[1], k) <= b.votos(turno, m[1], 35 - k):
                    self.item(a, self.linha(a, pos), f"{nome} {m[1]} vencedor", m[2], "o outro candidato")
                self.compara(a, pos, f"{nome} {m[1]} %", m[3], b.pct(turno, m[1], k), "ponto")
                if m[4]:
                    self.compara(a, pos, f"{nome} {m[1]} votos", m[4], b.votos(turno, m[1], k), "votos")
            if len(ufs) != 27:
                self.item(a, None, nome, f"{len(ufs)} UFs", "27 UFs")

        # Governador, 1º turno: os votos têm que existir na UF (o JSON guarda o número, não o nome).
        a = "index.html"
        for nome, fim, padrao in (("GOV", "};", r"(\w\w):\['[^']+','[^']+',[\d.]+,(\d+)\]"),
                                  ("RUN", "];", r"\['(\w\w)','[^']+','[^']+',[\d.]+,(\d+),'[^']+','[^']+',[\d.]+,(\d+)\]")):
            ini, corpo = self.bloco(a, f"var {nome} =", fim)
            for m in re.finditer(padrao, corpo):
                mais = sorted(b.d["gov_1t"][m[1].lower()]["votos"].values(), reverse=True)
                for texto, certo in zip(m.groups()[1:], mais):
                    self.compara(a, ini + m.start(), f"{nome} {m[1]} votos", texto, certo, "votos")
        for nome, fim, padrao in (("GOV", "};", r"(\w\w):\['[^']+','[^']+',([\d.]+),"),
                                  ("RUN", "];", r"\['(\w\w)','[^']+','[^']+',([\d.]+),\d+,'[^']+','[^']+',([\d.]+),")):
            ini, corpo = self.bloco(a, f"var {nome} =", fim)
            for m in re.finditer(padrao, corpo):
                for texto, certo in zip(m.groups()[1:], self.gov_validos("gov_1t", m[1])):
                    self.compara(a, ini + m.start(), f"{nome} {m[1]} %", texto, certo, "ponto")
        a = "mapa.html"
        ini, corpo = self.bloco(a, "const D_GOV=", "};")
        achados = re.findall(r"(\w\w):\{w:.*?,pct:([\d.]+),.*?,rpct:([\d.]+),turno:(\d)", corpo)
        self.igual(a, "D_GOV, estados", len(achados), 27)
        for uf, p1, p2, turno in achados:
            for quem, texto, certo in zip(("1º", "2º"), (p1, p2), self.gov_validos(f"gov_{turno}t", uf)):
                self.conferidos += 1
                if abs(float(texto) - certo) > 0.05 + 1e-9:
                    self.item(a, None, f"D_GOV {uf} {quem} %", texto, br(certo, 1))

        a = "2turno.html"
        ini, corpo = self.bloco(a, "var GOV2 =", "];")
        for m in re.finditer(r"\['(\w\w)','[^']+','[^']+',([\d.]+),(\d+),'[^']+','[^']+',([\d.]+),(\d+)\]", corpo):
            mais = sorted(b.d["gov_2t"][m[1].lower()]["votos"].values(), reverse=True)
            for i, v in enumerate(mais[:2]):
                self.compara(a, ini + m.start(), f"GOV2 {m[1]} %", m[2 + 2 * i], 100 * v / sum(mais), "ponto")
                self.compara(a, ini + m.start(), f"GOV2 {m[1]} votos", m[3 + 2 * i], v, "votos")

        # Mapa: dados do 2º turno por UF embutidos na página. ZZ fica sem as seções de junta.
        a = "mapa.html"
        ini, corpo = self.bloco(a, "const D_UF=", "};")
        for m in re.finditer(r"(\w\w):\{a:(\d+),c:(\d+),v:(\d+),b:(\d+),n:(\d+),l:(\d+),f:(\d+)\}", corpo):
            if m[1] == "ZZ":
                v = EXTERIOR["pres_2t"]["votos"]
                certos = [None] * 5 + [v["13"] - JUNTA_2T["13"], v["22"] - JUNTA_2T["22"]]
            else:
                u = b.d["pres_2t"][m[1].lower()]
                certos = [u["aptos"], u["comp"], sum(u["votos"].values()), u["brancos"], u["nulos"],
                          u["votos"]["13"], u["votos"]["22"]]
            for campo, texto, certo in zip("acvbnlf", m.groups()[1:], certos):
                if certo is not None:
                    self.compara(a, ini + m.start(), f"D_UF {m[1]}.{campo}", texto, certo, "votos")

    def gov_validos(self, turno, uf):
        """Percentual do 1º e do 2º colocado sobre os votos válidos, sem os anulados."""
        fora = GOV_ANULADOS.get(uf, []) if turno == "gov_1t" else []
        votos = [v for n, v in self.b.d[turno][uf.lower()]["votos"].items() if n not in fora]
        return [100 * v / sum(votos) for v in sorted(votos, reverse=True)[:2]]

    def igual(self, arq, campo, valor, certo):
        self.conferidos += 1
        if valor != certo:
            self.item(arq, None, campo, valor, certo)

    def cidades(self, caminho_csv):
        arq, a = "data/cidades.json", "2turno.html"
        d = json.loads((self.pasta / arq).read_text(encoding="utf-8"))
        lider = lambda l, f: "Lula" if l > f else "Flávio" if f > l else None
        self.igual(arq, "número de cidades", len(d["cidades"]), 20)
        for c in d["cidades"]:
            for t in ("1t", "2t"):
                for quem in ("lula", "flavio"):
                    self.igual(arq, f"{c['nome']}: % de {quem} no {t}", c[f"pct_{quem}_{t}"],
                               round(100 * c[f"{quem}_{t}"] / c[f"validos_{t}"], 2))
            self.igual(arq, f"{c['nome']}: válidos do 2t são só dos dois", c["validos_2t"], c["lula_2t"] + c["flavio_2t"])
            antes, depois = lider(c["lula_1t"], c["flavio_1t"]), lider(c["lula_2t"], c["flavio_2t"])
            if antes and depois:
                self.igual(arq, f"{c['nome']}: resultado", c["resultado"],
                           f"{depois} manteve" if antes == depois else f"{depois} virou no 2T")
        por_nome = {c["nome"]: c for c in d["cidades"]}
        # Brasília é o DF inteiro: tem que ser igual ao turnos_data.json.
        for t in ("1t", "2t"):
            for quem, k in (("lula", 13), ("flavio", 22)):
                self.igual(arq, f"Brasília: votos de {quem} no {t}", por_nome["Brasília"][f"{quem}_{t}"],
                           self.b.votos("pres_" + t, "DF", k))

        if "var CID" in self.txt[a]:
            self.item(a, self.linha(a, self.txt[a].index("var CID")), "tabela de cidades",
                      "lista CID digitada", "ler data/cidades.json")
        m, cap = d["municipios"], d["capitais"]
        self.igual(arq, "municípios: vencidos + empates = total",
                   m["lula_venceu_2t"] + m["flavio_venceu_2t"] + m["empate_2t"], m["total"])
        alta = lambda antes, depois: (100 * (depois / antes - 1), 1)
        reg = m["lula_venceu_por_regiao"]
        cartao = lambda texto: r'>([\d.]+)</div><div class="lbl">' + texto
        self.regra(a, "municípios de Lula no 2T", cartao(r"Municípios onde Lula venceu no 2T \((\d+)% a mais"),
                   (m["lula_venceu_2t"], "votos"), alta(m["lula_venceu_1t"], m["lula_venceu_2t"]))
        self.regra(a, "municípios de Flávio no 2T", cartao("Municípios onde Flávio venceu"), (m["flavio_venceu_2t"], "votos"))
        self.regra(a, "municípios que Lula virou", cartao("Municípios que Lula virou"), (m["lula_virou"], "votos"))
        self.regra(a, "municípios que Flávio virou", cartao("Município que Flávio virou"), (m["flavio_virou"], "votos"))
        self.regra(a, "municípios do Paraná", r"Lula cresceu em todos os (\d+) municípios do Paraná", (m["parana_total"], "votos"))
        self.igual(arq, "Paraná: Lula cresceu em todos", m["parana_lula_cresceu"], m["parana_total"])
        self.regra(a, "cidades a mais por região", r"Centro-Oeste, conquistou (\d+)% mais cidades; no Sul, (\d+)% mais",
                   alta(reg["Centro-Oeste"]["1t"], reg["Centro-Oeste"]["2t"]), alta(reg["Sul"]["1t"], reg["Sul"]["2t"]))
        bh = por_nome["Belo Horizonte"]
        self.regra(a, "BH, distância da virada", r"Em BH, ficou a ([\d,]+) ponto de virar", (50 - bh["pct_lula_2t"], "pct"))
        frase = re.search(r"Lula virou em duas capitais: (.+?) e (.+?)\.", self.txt[a])
        self.igual(a, "capitais que Lula virou", sorted(x.upper() for x in frase.groups()) if frase else None, cap["lula_virou"])
        self.igual(arq, "Lula cresceu em todas as capitais", [cap["lula_cresceu"], cap["total"]], [27, 27])

        if not caminho_csv.is_file():
            self.csv = f"pulado: {caminho_csv} não existe (normal no CI)"
            return
        spec = importlib.util.spec_from_file_location("gerar_cidades", Path(__file__).with_name("gerar_cidades.py"))
        g = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(g)
        do_csv = g.monta(g.ler_csv(caminho_csv))
        for c, certo in zip(d["cidades"], do_csv["cidades"]):
            self.igual(arq, f"{c['nome']}: igual ao CSV", c, certo)
        for bloco in ("municipios", "capitais"):
            self.igual(arq, f"{bloco}: igual ao CSV", d[bloco], do_csv[bloco])
        self.csv = f"comparado com {caminho_csv}"

    def governador_por_municipio(self):
        """mun_gov_geo.json diz quem é cada candidato, e as somas fecham com os totais por UF?"""
        a = "data/mun_gov_geo.json"
        d = json.loads((self.pasta / a).read_text(encoding="utf-8"))
        if "cand" not in d or "mun" not in d:
            self.igual(a, "formato", "sem a identificação dos candidatos", "rode scripts/bu/build_gov_mun.py")
            return
        geo = json.loads((self.pasta / "data/mun_geo.json").read_text(encoding="utf-8"))["features"]
        uf_de = {f["properties"]["c"]: f["properties"].get("u") for f in geo}
        # contorno sem resultado aparece cinza no mapa; município sem contorno nem aparece
        self.igual("data/mun_geo.json", "contornos sem resultado",
                   [f["properties"]["c"] for f in geo if not f["properties"].get("d")], [])
        self.igual(a, "municípios sem contorno no mapa", sorted(k for k in d["mun"] if k.startswith("tse:")), [])
        soma, votos = {}, {}
        for cod, m in d["mun"].items():
            uf = cod[4:6] if cod.startswith("tse:") else uf_de[cod]
            for i, v in enumerate(m[4:]):
                soma.setdefault(uf, [0] * 5)[i] += v
            for i in (0, 2):
                votos.setdefault(uf, {}).setdefault(str(m[i]), 0)
                votos[uf][str(m[i])] += m[i + 1]
            if m[1] < m[3] or m[1] + m[3] > m[4]:
                self.igual(a, f"{cod}: ordem e soma dos votos", m[:5], "1º >= 2º e 1º + 2º <= válidos")
        for uf in sorted(d["cand"]):
            turno = "gov_2t" if self.b.d["gov_2t"][uf.lower()].get("votos") else "gov_1t"
            u = self.b.d[turno][uf.lower()]
            certo = [sum(u["votos"].values()), u["aptos"], u["comp"], u["brancos"], u["nulos"]]
            for campo, x, y in zip(("válidos", "aptos", "comparecimento", "brancos", "nulos"), soma[uf], certo):
                self.igual(a, f"{uf}, soma dos municípios, {campo}", x, y)
            self.igual(a, f"{uf}, candidatos", sorted(d["cand"][uf]), sorted(u["votos"]))
            for n, v in votos[uf].items():
                # com dois candidatos, todo voto está no arquivo; com mais, é no máximo o total
                self.igual(a, f"{uf}, votos do {n}", v if turno == "gov_2t" else min(v, u["votos"].get(n, 0)),
                           u["votos"].get(n, 0) if turno == "gov_2t" else v)

    def analise(self):
        """Textos fixos da página de análise; os totais dela são conferidos por tests/analise.test.js."""
        a = "analise.html"
        meta = json.loads((self.pasta / "data" / "transferencia.json").read_text(encoding="utf-8"))["meta"]
        muns, fora = self.b.d["migration"]["muns"], self.b.d["exterior"]["pres_2t"]["cidades"]
        self.regra(a, "municípios e cidades do exterior na estimativa",
                   r"([\d.]+) municípios e (\d+) cidades do exterior", (muns, "votos"), (fora, "votos"))
        self.conferidos += 1
        if muns + fora != meta["n_municipalities"]:
            self.item(a, None, "lugares usados na estimativa", br(muns + fora), br(meta["n_municipalities"]))
        self.regra(a, "R² da estimativa", r"o modelo explica ([\d,]+)%", (100 * meta["r_squared"], "pct"))

    def historico_e_pesquisas(self):
        """2turno.html: o que não sai dos boletins de 2026 contra scripts/referencias_2t.json."""
        a, t = "2turno.html", self.txt["2turno.html"]
        ref = json.loads((RAIZ / "scripts" / "referencias_2t.json").read_text(encoding="utf-8"))
        mil, n1, n2 = 1e6, self.b.nac["pres_1t"], self.b.nac["pres_2t"]

        # 2022 contra 2026
        r = ref["presidente_2t_2022"]
        val22 = r["lula"] + r["bolsonaro"]
        l22, b22 = 100 * r["lula"] / val22, 100 * r["bolsonaro"] / val22
        l26, f26 = (100 * n2["votos"][k] / n2["validos"] for k in ("13", "22"))
        m22, m26 = r["lula"] - r["bolsonaro"], n2["votos"]["13"] - n2["votos"]["22"]
        a22 = 100 * r["abstencoes"] / (r["abstencoes"] + r["comparecimento"])
        a26 = 100 * (n2["aptos"] - n2["comp"]) / n2["aptos"]
        cel = lambda *partes: "".join(r'</td><td class="n[^"]*">' + p for p in partes)
        pct, dif = r"([\d,]+)%", r"[+−]([\d,]+)"
        self.regra(a, "2022, Lula", r"<td>Lula \(% votos válidos\)" + cel(pct, pct, dif), (l22, "pct"), (l26, "pct"), (l26 - l22, "pct"))
        self.regra(a, "2022, Bolsonaro", r"<td>Bolsonaro / Flávio \(%\)" + cel(pct, pct, dif), (b22, "pct"), (f26, "pct"), (b22 - f26, "pct"))
        self.regra(a, "2022, margem em votos", r"<td>Margem \(votos\)" + cel(r"~([\d,]+) milhões", r"~([\d,]+) milhões", r"\+([\d,]+)M"),
                   (m22, mil), (m26, mil), (m26 - m22, mil))
        self.regra(a, "2022, margem em pontos", r"<td>Margem \(pp\)" + cel(r"([\d,]+) pp", r"([\d,]+) pp", dif),
                   (l22 - b22, "pct"), (l26 - f26, "pct"), (l26 - f26 - l22 + b22, "pct"))
        self.regra(a, "2022, abstenção", r"<td>Abstenção \(2T\)" + cel(pct, pct, r"−([\d,]+)"), (a22, "pct"), (a26, "pct"), (a22 - a26, "pct"))
        self.regra(a, "2022, texto", r"menor margem da história: ([\d,]+) ponto percentual \(([\d,]+) milhões de votos\)\. "
                   r"Em 2026, contra Flávio Bolsonaro, a margem foi de ([\d,]+) pontos", (l22 - b22, 1), (m22, mil), (l26 - f26, "pct"))
        ufs26 = sorted(u.upper() for u in self.b.d["pres_2t"] if self.b.votos("pres_2t", u, 13) > self.b.votos("pres_2t", u, 22))
        ufs22 = r["estados_lula"]
        self.regra(a, "estados de Lula", r"<td>Lula venceu em" + cel(r"(\d+) estados", r"(\d+) estados"), (len(ufs22), "votos"), (len(ufs26), "votos"))
        self.regra(a, "UFs do adversário", r"<td>Adversário venceu em" + cel(r"(\d+) UFs", r"(\d+) UFs"), (27 - len(ufs22), "votos"), (27 - len(ufs26), "votos"))
        troca = re.search(r"em 2022 venceu em (\w\w), em 2026 perdeu (\w\w) mas ganhou (\w\w)", t)
        self.igual(a, "estados que mudaram de 2022 para 2026", list(troca.groups()) if troca else None,
                   [*(set(ufs22) - set(ufs26)), *(set(ufs22) - set(ufs26)), *(set(ufs26) - set(ufs22))])

        # "a menor desde 2006" só vale entre os 2ºs turnos: o 1º turno de 2010 teve menos
        ab = ref["abstencao"]
        self.igual(a, "abstenção é a menor em um 2º turno desde 2006",
                   [ano for ano, v in ab["2t"].items() if v <= a26], ["2006"])
        frases = re.findall(r"[^.<>]*(?:menor|menos)[^.<>]*desde 2006", t)
        self.igual(a, "frases com 'desde 2006'", len(frases), t.count("desde 2006") - t.count("Times Brasil: abstenção no 2º turno desde 2006"))
        self.igual(a, "'desde 2006' sem dizer que é entre 2ºs turnos", [f.strip() for f in frases if "em um 2º turno" not in f], [])
        self.igual(a, "presidente que perdeu o 1º turno: 2022 veio antes", "primeira vez que um presidente" in t, False)

        # pesquisas
        d = ref["datatrends"]
        linhas = re.findall(r'<tr><td>([^<]+)</td><td class="n">([\d,]+)%</td><td class="n">([\d,]+)%</td>'
                            r'(?:<td><span class="tag \w+">(\S+) \+([\d,]+)</span></td>)?</tr>', t)
        self.igual(a, "DataTrends, linhas", sorted(x[0] for x in linhas), sorted([*d["lula_flavio"], *d["nao_confirmado"]]))
        for nome, lula, flavio, quem, vant in linhas:
            if nome in d["lula_flavio"]:
                self.igual(a, f"DataTrends, {nome}", [num(lula), num(flavio)], d["lula_flavio"][nome])
            if quem:
                v = round(num(lula) - num(flavio), 1)
                self.igual(a, f"DataTrends, {nome}, vantagem", [quem, num(vant)], ["Lula" if v > 0 else "Flávio", abs(v)])
        br1 = lambda v: br(v, 1)
        for campo, trecho in (("homens", f'{br1(d["homens"][1])}%</div><div class="lbl">Flávio</div><div class="small">Lula: {br1(d["homens"][0])}%'),
                              ("mulheres", f'Flávio {br1(d["mulheres"][1])}% x Lula {br1(d["mulheres"][0])}%'),
                              ("registro", d["registro"]), ("campo", d["campo"])):
            self.igual(a, f"DataTrends, {campo}: '{trecho}' na página", trecho in t, True)
        q14, q21, f15 = ref["quaest"]["14/10"], ref["quaest"]["21/10"], ref["datafolha"]["15/10"]
        self.regra(a, "Quaest de 14/10", r"Quaest/TV Globo mostra Flávio (\d+)% × Lula (\d+)%", (q14["flavio_validos"], "votos"), (q14["lula_validos"], "votos"))
        self.regra(a, "Datafolha de 15/10", r"Datafolha mostra Flávio (\d+)% × Lula (\d+)%", (f15["flavio_validos"], "votos"), (f15["lula_validos"], "votos"))
        self.regra(a, "Quaest de 21/10, governo", r"(\d+)% aprovam o governo e (\d+)% desaprovam", (q21["aprova"], "votos"), (q21["desaprova"], "votos"))
        self.regra(a, "PL na Câmara", r"PL lidera a Câmara com (\d+) deputados", (ref["camara_2026"]["PL"], "votos"))

        # fatos com data e números que já saíram errados na página
        self.igual(a, "linha do tempo, debates", re.findall(r"\['(\d+) out','[^']*','([^']+)','[^']*','debate'\]", t), [tuple(x) for x in ref["debates_2t"]["na_pagina"]])
        p, dv = ref["parcial_19h24"], ref["divida_bruta"]
        self.regra(a, "parcial das 19h24", r"Às 19h24, com ([\d,]+)% das seções apuradas, ele tem ([\d,]+)%", (p["secoes"], "pct"), (p["lula_validos"], "pct"))
        self.igual(a, "data da diplomação do presidente", re.findall(r"<td>([\d/]+)</td><td>Diplomação de Lula", t), [ref["diplomacao_presidente"]["data"]])
        self.regra(a, "dívida bruta", r"dívida bruta passou de ([\d,]+)% do PIB em setembro para ([\d,]+)% em outubro de 2026 \(R\$ ([\d,]+) trilhões\)",
                   (dv["setembro_pib"], "pct"), (dv["outubro_pib"], "pct"), (dv["outubro_trilhoes"], 1))

        # dia da semana da linha do tempo
        semana = ("segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo")
        dias = re.findall(r"\['(\d+) out','(\S+)',", t)
        self.igual(a, "linha do tempo, dias com nome", len(dias) > 5, True)
        for dia, nome in dias:
            self.igual(a, f"linha do tempo, {dia}/10/2026", nome, semana[date(2026, 10, int(dia)).weekday()])

    def governadores_e_partidos(self):
        """2turno.html: eleito, partido e contagem por partido, dos boletins, nos dois turnos."""
        a, t = "2turno.html", self.txt["2turno.html"]
        cand = json.loads((self.pasta / "data/mun_gov_geo.json").read_text(encoding="utf-8"))["cand"]
        curto = lambda s: {"PODE": "PODEMOS"}.get(s.upper(), s.upper())

        def confere(uf, campo, nome, partido, certo):
            self.igual(a, f"{campo} {uf}, partido", curto(partido), curto(certo[1]))
            pal = lambda s: set(re.findall(r"\w{3,}", s.lower().replace("júnior", "jr").replace("prof.", "profa")))
            self.igual(a, f"{campo} {uf}, '{nome}' é '{certo[0]}'", bool(pal(nome) & pal(certo[0])), True)

        def ordem(turno, uf):
            fora = GOV_ANULADOS.get(uf, []) if turno == "gov_1t" else []
            v = {n: q for n, q in self.b.d[turno][uf.lower()]["votos"].items() if n not in fora}
            return [cand[uf][n] for n in sorted(v, key=v.get, reverse=True)]

        em_2t = sorted(u.upper() for u, d in self.b.d["gov_2t"].items() if d.get("votos"))
        _, corpo = self.bloco(a, "var GOV_ALL =", "};")
        todos = {m[0]: m[1:] for m in re.findall(r"(\w\w):\['([^']+)','([^']+)'\]", corpo)}
        self.igual(a, "GOV_ALL, estados", sorted(todos), sorted(cand))
        for uf, (nome, partido) in todos.items():
            confere(uf, "GOV_ALL", nome, partido, ordem("gov_2t" if uf in em_2t else "gov_1t", uf)[0])
        _, corpo = self.bloco(a, "var GOV2 =", "];")
        final = re.findall(r"\['(\w\w)','([^']+)','([^']+)',[\d.]+,\d+,'([^']+)','([^']+)'", corpo)
        self.igual(a, "GOV2, estados", sorted(f[0] for f in final), em_2t)
        for uf, n1, p1, n2, p2 in final:
            for (nome, partido), certo in zip(((n1, p1), (n2, p2)), ordem("gov_2t", uf)):
                confere(uf, "GOV2", nome, partido, certo)

        conta = Counter(p for _, p in todos.values())
        _, corpo = self.bloco(a, "var GOV_PARTIDOS =", "];")
        self.igual(a, "GOV_PARTIDOS", {p: int(n) for p, n in re.findall(r"\['([^']+)',(\d+)\]", corpo)}, dict(conta))
        extenso = ("zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez")
        frases = re.findall(r"(\w+) partidos comandam.*?O PL lidera com (\w+) governadores, seguido por PSD \((\d)\), PP \((\d)\), PT \((\d)\) e Republicanos \((\d)\)", t)
        self.igual(a, "frases com governadores por partido", len(frases), 2)
        for f in frases:
            self.igual(a, "governadores por partido no texto", [extenso.index(x) if x in extenso else int(x) for x in f],
                       [len(conta)] + [conta[p] for p in ("PL", "PSD", "PP", "PT", "Republicanos")])
        pp_1t = sum(todos[u][1] == "PP" for u in todos if u not in em_2t)
        m = re.search(r"O PP foi o grande vencedor da etapa final, saindo de (\w+) para (\w+) governos", t)
        self.igual(a, "PP antes e depois do 2º turno", [extenso.index(x) for x in m.groups()] if m else None, [pp_1t, conta["PP"]])
        dif = {}
        for uf in em_2t:
            v = sorted(self.b.d["gov_2t"][uf.lower()]["votos"].values(), reverse=True)
            dif[uf] = (v[0] - v[1], 100 * (v[0] - v[1]) / sum(v))
        self.igual(a, "menor margem entre governadores", min(dif, key=dif.get), "RN")
        self.regra(a, "margem no RN", r"apenas ([\d.]+) votos de diferença, ou ([\d,]+) ponto percentual", (dif["RN"][0], "votos"), (dif["RN"][1], "pct"))
        self.regra(a, "Tocantins nas ressalvas", r"Vicentinho Júnior teve ([\d.]+) votos e Profa Dorinha, ([\d.]+)",
                   *((v, "votos") for v in sorted(self.b.d["gov_2t"]["to"]["votos"].values(), reverse=True)))

    def senado(self):
        """index.html: votos e percentual dos 54 eleitos. Cada eleitor teve dois votos, e o percentual
        é sobre os votos de todos os candidatos a senador na UF."""
        a = "index.html"
        fichas = json.loads((self.pasta / "data" / "politicos.json").read_text(encoding="utf-8"))
        ref = json.loads((RAIZ / "scripts" / "referencias_senado.json").read_text(encoding="utf-8"))
        eleitos = {}
        for p in fichas.values():
            if p["cargo"] == "senator" and p["resultado"]["situacao"].startswith("Eleito"):
                eleitos.setdefault(p["estado"], []).append((p["resultado"]["votos"], p["resultado"]["pct"]))
        for uf, p in ref["eleitos"].items():
            eleitos.setdefault(uf, []).append((p["votos"], p["pct"]))
        ini, corpo = self.bloco(a, "var SEN =", "];")
        linhas = list(re.finditer(r"\['(\w\w)','[^']+','[^']+',([\d.]+),'[^']+','[^']+',([\d.]+),(\d+),(\d+)\]", corpo))
        self.igual(a, "SEN, estados", sorted(m[1] for m in linhas), sorted(eleitos))
        for m in linhas:
            uf = m[1]
            certos = sorted(eleitos.get(uf, []), reverse=True)
            self.igual(a, f"SEN {uf}, número de eleitos", len(certos), 2)
            for (votos, pct), gp, gv in zip(certos, (2, 3), (4, 5)):
                self.compara(a, ini + m.start(gv), f"SEN {uf}, votos", m[gv], votos, "votos")
                self.compara(a, ini + m.start(gp), f"SEN {uf}, percentual", m[gp], pct, "ponto")
            # votos e percentual dos dois eleitos têm que dar o mesmo total de votos da UF
            total = [int(m[gv]) / float(m[gp]) for gp, gv in ((2, 4), (3, 5))]
            self.igual(a, f"SEN {uf}, os dois percentuais têm a mesma base", abs(total[0] / total[1] - 1) < 0.001, True)
        ac, fora = sorted(eleitos["AC"], reverse=True), ref["registro_negado"]["AC"]["votos"]
        base = max(v / (p / 100) for v, p in ac) - fora
        self.regra(a, "Senado no Acre sem os votos do registro negado", r"Marcio Bittar teria ([\d,]+)% e Mara Rocha, ([\d,]+)%",
                   *((100 * v / base, "pct") for v, _ in ac))

    def pesquisas_2t(self):
        """analise.html: tabela, gráfico e frase das pesquisas do 2º turno contra a referência."""
        a, t = "analise.html", self.txt["analise.html"]
        ref = json.loads((RAIZ / "scripts" / "referencias_2t.json").read_text(encoding="utf-8"))["pesquisas_2t"]
        _, corpo = self.bloco(a, "turno2:{", "turno1:{")
        tab = re.findall(r"\{nome:'([^']+)',data:'([^']+)',lula:([\d.]+),flavio:([\d.]+),margem:([\d.]+)", corpo)
        self.igual(a, "pesquisas do 2º turno, última de cada instituto",
                   [[n, d, float(lu), float(f), float(m)] for n, d, lu, f, m in tab],
                   [[p["instituto"], p["campo"], p["lula"], round(100 - p["lula"], 2), p["margem"]] for p in ref["ultimas"]])
        self.igual(a, "pesquisas do 2º turno, gráfico",
                   [[d, n, float(v)] for d, n, v in re.findall(r"\{data:'([^']+)',nome:'([^']+)',lula:([\d.]+)\}", corpo)],
                   [[p["data"], p["instituto"], p["lula"]] for p in ref["divulgadas"]])
        dif = [2 * p["lula"] - 100 for p in ref["ultimas"]]
        n, com_lula = len(dif), sum(d > 0 for d in dif)
        empate = sum(abs(d) <= 2 * p["margem"] + 1e-9 for d, p in zip(dif, ref["ultimas"]))
        self.regra(a, "frase das pesquisas", r"Dos (\d+) institutos reunidos aqui, (\d+) mostravam Flávio Bolsonaro à frente na última pesquisa e (\d+) mostravam Lula",
                   (n, "votos"), (sum(d < 0 for d in dif), "votos"), (com_lula, "votos"))
        self.regra(a, "frase do empate técnico", r"Em (\d+) dos (\d+), a diferença entre os dois cabia na margem", (empate, "votos"), (n, "votos"))
        self.regra(a, "frase do gráfico das pesquisas", r"São (\d+) pesquisas nacionais de (\d+) institutos", (len(ref["divulgadas"]), "votos"), (n, "votos"))

    def municipios_que_mudaram(self, caminho_csv):
        """turnos_data.json: os 30 municípios de cada lado são os 30 do país, e não 10 por UF."""
        lista = self.b.d["swings"]
        self.igual("data/turnos_data.json", "swings, 30 de cada lado",
                   [len(lista), lista == sorted(lista, key=lambda x: x["swing"])], [60, True])
        if not caminho_csv or not caminho_csv.exists():
            return
        todos = []
        with open(caminho_csv, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                if r["uf"] == "ZZ":
                    continue
                margem = []
                for turno in ("1t", "2t"):
                    v = {k: int(r[k] or 0) for k in r if re.fullmatch(rf"v\d+_{turno}", k)}
                    margem.append(100 * (v[f"v22_{turno}"] - v[f"v13_{turno}"]) / (sum(v.values()) or 1))
                todos.append((round(margem[1] - margem[0], 2), r["uf"].lower(), r["cd_mun"]))
        todos.sort()
        # o empate no corte é desfeito pelo valor: só se compara a mudança, não o código
        certo = [x[0] for x in todos[:30] + todos[-30:]]
        self.igual("data/turnos_data.json", "swings, os maiores do país", [x["swing"] for x in lista], certo)
        por_mun = {x[1:]: x[0] for x in todos}
        self.igual("data/turnos_data.json", "swings, valor de cada município",
                   [x["nome"] for x in lista if por_mun.get((x["uf"], x["cd"])) != x["swing"]], [])

    def rodar(self, caminho_csv):
        self.base_externa()
        self.analise()
        self.senado()
        self.pesquisas_2t()
        self.municipios_que_mudaram(caminho_csv)
        self.votos_grandes()
        self.nacionais()
        self.exterior_por_pais(caminho_csv)
        self.texto_por_uf()
        self.listas_por_uf()
        self.cidades(caminho_csv)
        self.governador_por_municipio()
        self.governadores_e_partidos()
        self.historico_e_pesquisas()
        cresc = [i for i in self.itens if i.get("lista") == "CRESC"]
        return {
            "divergencias": len(self.itens),
            "numeros_conferidos": self.conferidos,
            "cresc_ufs_divergentes": len({i["uf"] for i in cresc}),
            "cresc_ufs_acima_de_0_1": len({i["uf"] for i in cresc if abs(i["diferenca"]) > 0.1}),
            "cidades_csv": self.csv,
            "itens": self.itens,
            "nao_conferidos": [{"arquivo": a, "o_que": o} for a, o in NAO_CONFERIDOS],
        }


def main():
    ap = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="exemplos:\n  python scripts/conferir_numeros.py\n  python scripts/conferir_numeros.py --json\n\n"
               "código de saída: 0 sem divergência, 1 com divergência, 2 se faltar arquivo")
    ap.add_argument("--json", action="store_true", help="saída em JSON")
    ap.add_argument("--pasta", type=Path, help="pasta com as páginas e data/ (padrão: public/ se existir, senão a raiz)")
    ap.add_argument("--csv", type=Path, default=RAIZ.parent / "apuracao-urnas" / "mun_turnos.csv",
                    help="CSV por município; se não existir, essa comparação é pulada")
    args = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    pasta = args.pasta or (RAIZ / "public" if (RAIZ / "public" / "index.html").exists() else RAIZ)
    try:
        dados = json.loads((pasta / "data" / "turnos_data.json").read_text(encoding="utf-8"))
        r = Conferidor(pasta, Base(dados)).rodar(args.csv)
    except FileNotFoundError as e:
        print(f"Arquivo não encontrado: {e.filename}. Use --pasta para dizer onde estão as páginas.", file=sys.stderr)
        return 2

    if args.json:
        print(json.dumps(r, ensure_ascii=False, indent=2))
    else:
        for i in r["itens"]:
            print(f"{i['arquivo']}:{i['linha'] or '?'}  {i['campo']}: página {i['valor_pagina']}, dados {i['valor_dados']}")
        print(f"{r['divergencias']} divergência(s) em {r['numeros_conferidos']} números conferidos.")
        print(f"cidades.json contra o CSV: {r['cidades_csv']}")
        for n in r["nao_conferidos"]:
            print(f"não conferido: {n['arquivo']}, {n['o_que']}")
    return 1 if r["divergencias"] else 0


if __name__ == "__main__":
    sys.exit(main())
