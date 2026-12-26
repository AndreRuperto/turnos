"""Gera os ícones da identidade "Boletim de urna" em public/assets/favicon/boletim*.

O desenho nasce numa grade de 16 px, então é o mesmo em todos os tamanhos: a folha do 1º turno
em papel, a do 2º em tinta. Uso: python scripts/gerar_marca.py  (precisa de playwright)
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "assets" / "favicon"
ESCALA = json.loads((RAIZ / "docs/design/tokens.json").read_text(encoding="utf-8"))["escala"]["papel"]
PAPEL, TINTA = ESCALA["0"]["$value"], ESCALA["tinta"]["$value"]


def svg():
    pagina = (RAIZ / "public" / "2turno.html").read_text(encoding="utf-8")
    ini = pagina.index('<svg class="marca"')
    desenho = pagina[ini:pagina.index("</svg>", ini) + 6]
    return (desenho.replace('class="marca" ', 'xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', "")
            .replace('class="m-papel"', f'fill="{PAPEL}"').replace('class="m-tinta"', f'fill="{TINTA}"')
            .replace('class="m-borda"', f'fill="none" stroke="{TINTA}"'))


if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    s = svg()
    (SAIDA / "boletim.svg").write_text(s + "\n", encoding="utf-8", newline="\n")
    with sync_playwright() as p:
        nav = p.chromium.launch()
        for px in (16, 32, 180):
            pg = nav.new_page(viewport={"width": px, "height": px})
            pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{px}px;height:{px}px}}</style>{s}')
            pg.screenshot(path=SAIDA / f"boletim-{px}.png")
        nav.close()
    print("boletim.svg e boletim-16, 32 e 180.png gerados")
