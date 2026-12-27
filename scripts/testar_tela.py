"""Abre no Chromium as páginas com a identidade "Boletim de urna" e confere o que a banca de 26/12/2026 reprovou.

Roda em 320, 412 e 1366 px, nos temas claro e escuro, com TODO site de fora bloqueado: se a página
depender de outro servidor para funcionar, falha aqui.

CSP: as páginas saem com a política de csp.js. "Página migrada" é a que não tem <script> sem src nem atributo
on...= no HTML. Nela a política vale de verdade e qualquer violação é falha. Nas outras ela vai como
Report-Only (nada é bloqueado) e as violações só são contadas. O mesmo vale para o caso "sem JSON", que
bloqueia data/*.json e exige o aviso .sem-dado: reprova página migrada e só avisa nas outras.

Uso: python scripts/testar_tela.py [--raiz public] [--fotos PASTA] [--json]
Sai com 0 se tudo passou e 1 se algo falhou. Precisa de: pip install playwright && playwright install chromium
"""
import argparse
import functools
import http.server
import json
import subprocess
import sys
import threading
import time
from concurrent.futures import ProcessPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

LARGURAS = {320: 700, 412: 915, 1366: 900}
TEMAS = ("light", "dark")

# Contraste do texto contra o fundo pintado mais próximo (ou o quadrado, no mapa).
CONTRASTE = r"""() => {
  const cor = s => { const m = s.match(/[\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1]; };
  const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const ruins = new Map();
  for (const el of document.querySelectorAll('body *')) {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if (['SCRIPT', 'STYLE', 'TITLE'].includes(el.tagName.toUpperCase()) || el.closest('.uf-label')) continue;
    const cs = getComputedStyle(el), svg = el.namespaceURI.endsWith('svg');
    let fundo = [255, 255, 255, 1];
    const placa = svg && el.parentNode.querySelector('rect');
    if (placa) fundo = cor(getComputedStyle(placa).fill);
    else for (let p = el; p; p = p.parentElement) { const c = cor(getComputedStyle(p).backgroundColor); if (c[3] === 1) { fundo = c; break; } }
    const px = parseFloat(cs.fontSize), grande = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
    const r = razao(cor(svg ? cs.fill : cs.color), fundo);
    if (r < (grande ? 3 : 4.5)) ruins.set((el.className.baseVal ?? el.className) || el.tagName, r.toFixed(2) + ' em "' + el.textContent.trim().slice(0, 24) + '"');
  }
  return [...ruins].map(([k, v]) => k + ': ' + v);
}"""

MAPA = r"""() => {
  const lum = s => { const f = s.match(/[\d.]+/g).slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const uf = {}; document.querySelectorAll('#mapPres2 .tile').forEach(t => uf[t.querySelector('.u').textContent] = getComputedStyle(t.querySelector('rect')).fill);
  const legenda = [...document.querySelectorAll('#presidente .legend i')].map(i => getComputedStyle(i).backgroundColor);
  return { uf, legenda, escuroNoForte: lum(uf.PR) < lum(uf.SP) && lum(uf.BA) < lum(uf.MG) };
}"""


@functools.lru_cache(maxsize=None)
def migrada(arquivo):
    """True se o HTML em disco não tem <script> sem src nem atributo on...= (onclick, onerror etc.)."""
    if not arquivo.is_file():
        return False
    embutido = []

    class Leitor(HTMLParser):
        def handle_starttag(self, tag, attrs):
            nomes = [n for n, _ in attrs]
            if (tag == "script" and "src" not in nomes) or any(n.startswith("on") for n in nomes):
                embutido.append(tag)

    Leitor().feed(arquivo.read_text(encoding="utf-8"))
    return not embutido


def arquivo_de(raiz, url):
    return raiz / (unquote(url.split("?")[0]).lstrip("/") or "index.html")


def politica_csp():
    """O texto do cabeçalho, escrito em csp.js (o mesmo que o servidor vai usar)."""
    r = subprocess.run(["node", str(Path(__file__).resolve().parent.parent / "csp.js")],
                       capture_output=True, encoding="utf-8", check=True)
    return r.stdout.strip()


def vigiar(ctx, violacoes):
    """Guarda em violacoes o que a CSP barrou (ou barraria) nas páginas deste contexto."""
    ctx.expose_function("__violacaoCSP", lambda v: violacoes["eventos"].append(v))
    ctx.add_init_script("""document.addEventListener('securitypolicyviolation', e => window.__violacaoCSP(
        e.effectiveDirective + ' bloqueou ' + (e.blockedURI || 'inline') + ' (linha ' + e.lineNumber + ')'), true)""")
    ctx.on("console", lambda m: violacoes["console"].append(m.text)
           if "Content Security Policy" in m.text and ("violates" in m.text or "Refused" in m.text) else None)


def esperar(pg, expressao, limite=None):
    """Como o wait_for_function, mas sem eval dentro da página, que a CSP proíbe."""
    fim = time.monotonic() + (limite or 4)
    while not pg.evaluate(f"!!({expressao})"):
        if time.monotonic() > fim:
            raise TimeoutError(f"tempo esgotado esperando {expressao}")
        pg.wait_for_timeout(50)


def servir(raiz, csp):
    class Mudo(http.server.SimpleHTTPRequestHandler):
        protocol_version = "HTTP/1.1"  # reaproveita a conexão: uma por arquivo esgotava as do Windows

        def log_message(self, *a):
            pass

        def end_headers(self):
            alvo = arquivo_de(raiz, self.path)
            if alvo.suffix == ".html":
                # fora das migradas só relata: bloquear o script embutido apagaria a página inteira
                nome = "Content-Security-Policy" if migrada(alvo) else "Content-Security-Policy-Report-Only"
                self.send_header(nome, csp)
            super().end_headers()

        def do_POST(self):  # /api/event do rastreador
            self.rfile.read(int(self.headers.get("Content-Length", 0)))
            self.send_response(204)
            self.end_headers()
    class Servidor(http.server.ThreadingHTTPServer):
        request_queue_size = 128  # o padrão é 5: com as larguras em paralelo, recusava conexão e a página vinha sem um .js

    s = Servidor(("127.0.0.1", 0), functools.partial(Mudo, directory=str(raiz)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, f"http://127.0.0.1:{s.server_port}"


def testar(nav, base, largura, tema, fotos, violacoes):
    falhas = []

    def ok(cond, nome, detalhe=""):
        if not cond:
            falhas.append(f"{nome}{': ' + str(detalhe) if detalhe != '' else ''}")

    ctx = nav.new_context(viewport={"width": largura, "height": LARGURAS[largura]}, color_scheme=tema,
                          has_touch=largura < 800, reduced_motion="reduce")
    ctx.route("**/*", lambda rota: rota.continue_() if rota.request.url.startswith(base) else rota.abort())
    vigiar(ctx, violacoes)
    pg = ctx.new_page()
    pg.set_default_timeout(4000)
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(base + "/2turno.html")
    esperar(pg, "document.querySelectorAll('#crescRows tr').length===27 && document.querySelectorAll('#cidRows tr').length>5")
    js = pg.evaluate

    ok(not erros, "erro de JavaScript com os sites de fora bloqueados", erros[:2])
    ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral")
    ok(not js("[...document.querySelectorAll('dialog[open],.ob-overlay')].some(e=>!e.hidden)"), "ajuda aberta sozinha por cima do resultado")
    if largura >= 412:
        ok(js("[...document.querySelectorAll('.apuracao .num')][0].getBoundingClientRect().bottom<innerHeight"), "o resultado não aparece na primeira tela")
    js("scrollTo(0,3000)")
    ok(not js("[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&!e.hidden&&e.checkVisibility()).length"), "algo fixo cobre o dado")
    js("scrollTo(0,0)")
    if fotos:
        pg.wait_for_timeout(300)
        pg.screenshot(path=fotos / f"{largura}-{tema}-topo.png")
        pg.screenshot(path=fotos / f"{largura}-{tema}.png", full_page=True)

    # estrutura
    ok(js("document.querySelectorAll('main').length") == 1, "falta <main>")
    pg.keyboard.press("Tab")
    ok(js("document.activeElement.getAttribute('href')") == "#resumo", "o 1º Tab não é o atalho para o resultado")
    ok(js("[...document.querySelectorAll('section')].every(s=>s.querySelector('.ident') && getComputedStyle(s,'::before').backgroundImage.includes('gradient'))"),
       "trecho sem picote ou sem identificação")
    ok(js("[...document.querySelectorAll('.nav-links a')].every(a=>a.getClientRects().length===1 && a.offsetHeight<60)"), "item do menu em duas linhas")
    peq = js("""[...document.querySelectorAll('button,summary,.nav-links a,td a,.site-footer a')].filter(e=>e.checkVisibility())
        .map(e=>[e.textContent.trim().slice(0,20),e.getBoundingClientRect()]).filter(([t,r])=>r.width<24||r.height<20).map(x=>x[0])""")
    ok(not peq, "alvo pequeno demais", peq[:4])

    # mapas
    m = js(MAPA)
    ok(m["escuroNoForte"], "no mapa, 60% ou mais não é o tom mais escuro")
    ok(all(m["uf"][u] in m["legenda"] for u in ("PR", "SP", "BA", "MG")), "cor do mapa fora da legenda")
    ok(js("document.querySelectorAll('#govTodosRows tr').length") == 27, "os 27 governadores não estão em texto")

    # teclado: só foco e Enter, sem clique
    evs = pg.locator(".evento>summary, .tl2-card")
    abertos = 0
    for i in range(evs.count()):
        e = evs.nth(i)
        e.evaluate("e=>{const f=e.closest('.fase');if(f)f.open=true;e.focus()}")
        if js("document.activeElement.matches('summary')"):
            pg.keyboard.press("Enter")
            abertos += e.evaluate("e=>e.parentNode.open && e.parentNode.querySelector('p').checkVisibility()")
    # a lista dos eventos pode estar na página ou no js/pagina-2turno.js dela
    total = js(r"""(async()=>{const s=await fetch('js/pagina-2turno.js').then(r=>r.ok?r.text():'').catch(()=>'');
        return ((document.documentElement.innerHTML+s).match(/var PHASES=[\s\S]*?\n\];/)||[''])[0].split(/\n\['/).length-1})()""")
    ok(total > 0 and evs.count() == total and abertos == total, "eventos que abrem pelo teclado", f"{abertos} de {evs.count()}")
    tabs = js("document.querySelectorAll('table:has(th.sort)').length")
    ordenadas = 0
    for i in range(tabs):
        th = pg.locator("table:has(th.sort)").nth(i).locator("th.sort").first
        th.evaluate("t=>(t.querySelector('button')||t).focus()")
        pg.keyboard.press("Enter")
        ordenadas += th.get_attribute("aria-sort") == "ascending"
    ok(ordenadas == tabs, "tabelas que ordenam pelo teclado", f"{ordenadas} de {tabs}")

    # contraste com tudo aberto
    js("document.querySelectorAll('details').forEach(d=>d.open=true)")
    ruins = js(CONTRASTE)
    ok(not ruins, "contraste abaixo do mínimo", ruins[:6])
    ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral com tudo aberto")

    # ajuda
    pg.locator(".help-btn").focus()
    pg.keyboard.press("Enter")
    if js("!!document.querySelector('dialog[open]')"):
        ok(js("document.querySelector('dialog').contains(document.activeElement)"), "o foco não entra na ajuda")
        ok(js("(d=>d.scrollWidth<=d.clientWidth)(document.querySelector('dialog'))"), "a ajuda corta texto")
        ruins = js(CONTRASTE)
        ok(not ruins, "contraste na ajuda", ruins[:4])
        if fotos:
            pg.screenshot(path=fotos / f"{largura}-{tema}-ajuda.png")
        pg.keyboard.press("Escape")
        ok(js("!document.querySelector('dialog[open]') && document.activeElement.matches('.help-btn')"), "Esc não fecha a ajuda ou o foco se perde")
    else:
        ok(False, "a ajuda não é uma janela <dialog>")
    # fonte que não carregou: a letra reserva pode ser bem mais larga
    pg.add_style_tag(content=':root:root:root{--fonte-titulo:Verdana,"DejaVu Sans"!important;--fonte-texto:Verdana,"DejaVu Sans"!important}')
    ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral com a letra reserva")
    pg.wait_for_timeout(100)  # entrega das últimas violações de CSP
    ctx.close()
    return falhas


def comum(nav, base, largura, tema, fotos, violacoes, nome, url, espera):
    """O que vale para qualquer página da identidade."""
    falhas = []

    def ok(cond, texto, detalhe=""):
        if not cond:
            falhas.append(f"{texto}{': ' + str(detalhe) if detalhe != '' else ''}")

    ctx = nav.new_context(viewport={"width": largura, "height": LARGURAS[largura]}, color_scheme=tema,
                          has_touch=largura < 800, reduced_motion="reduce")
    # o mapa usa o Leaflet do unpkg (com integrity); o resto dos sites de fora fica bloqueado
    livres = (base, "https://unpkg.com/leaflet@") if nome == "mapa" else (base,)
    ctx.route("**/*", lambda rota: rota.continue_() if rota.request.url.startswith(livres) else rota.abort())
    vigiar(ctx, violacoes)
    pg = ctx.new_page()
    pg.set_default_timeout(15000 if nome == "mapa" else 4000)
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    perdidos = []
    pg.on("requestfailed", lambda r: perdidos.append(f"{r.url} ({r.failure})") if r.url.startswith(base) else None)
    pg.goto(base + url)
    esperar(pg, espera, 15 if nome == "mapa" else 4)
    js = pg.evaluate
    ok(not erros, "erro de JavaScript com os sites de fora bloqueados", erros[:2])
    ok(not perdidos, "arquivo do próprio site não carregou", perdidos[:3])
    if fotos:
        pg.screenshot(path=fotos / f"{nome}-{largura}-{tema}.png", full_page=True)
    ok(js("document.querySelectorAll('main').length") == 1, "falta <main>")
    pg.keyboard.press("Tab")
    ok(js("[...document.querySelectorAll('section')].every(s=>s.hidden) || document.activeElement.matches('.pular') && !!document.querySelector(document.activeElement.getAttribute('href'))"), "o 1º Tab não é o atalho para o conteúdo")
    ok(js("[...document.querySelectorAll('section')].every(s=>s.querySelector('.ident') && getComputedStyle(s,'::before').backgroundImage.includes('gradient'))"),
       "trecho sem picote ou sem identificação")
    esperar(pg, "[...document.querySelectorAll('img:not(.leaflet-tile)')].every(i=>i.complete||i.loading==='lazy'||!i.checkVisibility())")
    quebradas = js("[...document.querySelectorAll('img:not(.leaflet-tile)')].filter(i=>i.checkVisibility()&&i.loading!=='lazy'&&!(i.complete&&i.naturalWidth>0)).map(i=>[i.getAttribute('src'),i.complete,i.naturalWidth])")
    ok(not quebradas, "imagem quebrada", quebradas[:4])
    js("document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('.abre').forEach(b=>b.click())")
    peq = js("""[...document.querySelectorAll('button,summary,.nav-links a,td a,.redes a,.voltar,.pol-tse,.site-footer a')].filter(e=>e.checkVisibility())
        .map(e=>[e.getAttribute('aria-label')||e.textContent.trim().slice(0,20),e.getBoundingClientRect()]).filter(([t,r])=>r.width<24||r.height<20).map(x=>x[0])""")
    ok(not peq, "alvo pequeno demais", peq[:4])
    ok(not js("[...document.querySelectorAll('thead th')].filter(t=>t.scope!=='col'||!t.textContent.trim()).length"), "cabeçalho de tabela sem escopo ou sem nome")
    ok(js("(n=>new Set(n).size===n.length)([...document.querySelectorAll('.scroll')].map(s=>s.getAttribute('aria-label')))"), "duas tabelas com o mesmo nome")
    ok(not js("[...document.querySelectorAll('main *')].some(e=>!e.children.length&&e.checkVisibility()&&/^Carregando/.test(e.textContent))"), "'Carregando' que nunca termina")
    if js("(m=>!!m&&!m.hidden&&!!m.querySelector('a[href^=\"#\"]'))(document.querySelector('.nav-links'))"):
        cortados = js("""[...document.querySelectorAll('.nav-links a')].filter(a=>{a.focus({preventScroll:true});const m=a.parentNode.getBoundingClientRect(),r=a.getBoundingClientRect();
            return r.width<=m.width&&(r.left<m.left-1||r.right>m.right+1)}).map(a=>a.textContent.trim())""")
        ok(not cortados, "item do menu em foco fica cortado", cortados[:4])
        js("document.activeElement.blur();scrollTo(0,document.querySelectorAll('section')[1].getBoundingClientRect().top+scrollY-80)")
        pg.wait_for_timeout(150)
        ok(js("document.querySelectorAll('.nav-links a.on[aria-current]').length") == 1, "o menu não marca o trecho atual")
    ok(not js("[...document.querySelectorAll('main a')].some(a=>a.checkVisibility()&&/^rgb\\(0, 0, 238|^rgb\\(158, 158, 255/.test(getComputedStyle(a).color))"), "link na cor padrão do navegador")
    if nome == "mapa":
        # a legenda e a ajuda dela seguem a regra que pinta o mapa
        ajuda = js("document.querySelector('.lg-title .help-text').textContent")
        ok(all(x in ajuda for x in ("5 a 15 pontos", "15 a 30", "até 5 pontos")) and "60%" not in ajuda, "ajuda da legenda não diz a margem", ajuda)
        ok(js("""[[52,48,'marginal'],[48,52,'marginal'],[55,45,'lula5'],[45,55,'flavio5'],[60,40,'lula15'],[40,60,'flavio15'],[70,30,'lula30'],[30,70,'flavio30']]
            .every(([l,f,c])=>marginCategory(l,f)===c)"""), "faixas da legenda mudaram: rever a ajuda")
        fora = js("""(()=>{const n=s=>s.match(/rgb\\([^)]*\\)/g).map(c=>c.match(/\\d+/g).map(Number));
            const meio={lula30:[[70,30]],lula15:[[61,39]],lula5:[[55,45]],marginal:[[51.25,48.75],[48.75,51.25]],flavio5:[[45,55]],flavio15:[[39,61]],flavio30:[[30,70]]};
            return Object.entries(meio).filter(([k,v])=>{const e=getComputedStyle(document.querySelector(`[data-filter=${k}] .lg-box`)),q=n(e.backgroundImage==='none'?e.backgroundColor:e.backgroundImage);
              return !v.every(([l,f])=>{const c=n(elColor(l,f))[0];return q.some(x=>x.every((y,i)=>Math.abs(y-c[i])<=16))})}).map(([k])=>k)})()""")
        ok(not fora, "cor da legenda que não existe no mapa", fora)
        pg.click(".lg-title .help-tip")
        pg.wait_for_timeout(250)
        ok(js("""(()=>{const r=document.querySelector('.lg-title .help-text').getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0})()"""), "ajuda da legenda cortada")
        pg.click(".lg-title .help-tip")
        ok(not js("[...document.querySelectorAll('.ri,.sr,.lg-row,.dd-item')].filter(e=>e.tabIndex!==0||e.getAttribute('role')!=='button').length"), "linha do mapa sem teclado")
        js("document.querySelector('.ri').focus()")
        pg.keyboard.press("Enter")
        esperar(pg, "document.querySelector('.ri').getAttribute('aria-expanded')==='true'", 15)
        ok(js("document.querySelector('.ri-detail').checkVisibility()"), "Enter não abre a região")
        pg.click("#dd-btn")
        ok(js("[...document.querySelectorAll('.dd-item')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})"), "menu Destaques fora da tela")
        ruins = js(CONTRASTE)
        ok(not ruins, "contraste abaixo do mínimo com o menu aberto", ruins[:6])
        # abertura: o Brasil inteiro na tela, com as 27 siglas
        ok(js("map.getBounds().contains([[-33.7,-73.9],[5.2,-34.8]])"), "o mapa não abre com o Brasil inteiro")
        siglas = js("new Set([...document.querySelectorAll('.uf-label')].map(e=>e.textContent.trim().slice(0,2))).size")
        ok(siglas == 27, "faltam siglas na abertura do mapa", siglas)
        for i, modo in enumerate(("pop", "lp", "mq")):
            if i:
                pg.click("#dd-btn")
            if modo == "mq":  # letra reserva larga: o nome tem de ser medido com a letra que está na tela
                js("""document.head.insertAdjacentHTML('beforeend','<style id="reserva">:root:root:root{--fonte-texto:Verdana,"DejaVu Sans"!important}</style>')""")
            pg.click(f".dd-item[data-val={modo}]")
            esperar(pg, "document.querySelectorAll('.dt-ponto').length===27", 15)
            ok(js("document.querySelectorAll('#dlist li').length") == 27, f"lista de destaques incompleta: {modo}")
            esperar(pg, "destaques.every(t=>t.ly&&t.ly.options.color==='#ffd740')", 15)
            contornos = js("(()=>{let n=0;munLayer.eachLayer(l=>{n+=l.options.color==='#ffd740'});return n})()")
            ok(contornos == 27, f"contorno de outro destaque ficou no mapa: {modo}", contornos)
            ok(js("!document.querySelector('.uf-label')"), f"siglas por cima dos destaques: {modo}")
            ruim = js("""(()=>{const m=document.getElementById('map').getBoundingClientRect(),r=[...document.querySelectorAll('.dt-rot')].map(e=>[e.textContent,e.getBoundingClientRect(),e.scrollWidth>e.clientWidth+1]);
                return r.length<3?['só '+r.length+' nomes']:r.filter(([t,a,c],i)=>c||a.left<m.left||a.right>m.right||r.some(([,b],j)=>j>i&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)).map(x=>x[0])})()""")
            ok(not ruim, f"nome de destaque cortado ou sobreposto: {modo}", ruim[:4])
        js("document.getElementById('reserva').remove()")
        ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral com os destaques")
        ruins = js(CONTRASTE)
        ok(not ruins, "contraste abaixo do mínimo nos destaques", ruins[:6])
        if fotos:
            pg.screenshot(path=fotos / f"{nome}-destaques-{largura}-{tema}.png", full_page=True)
        pg.click("#btnGovernador")
        ok(js("document.getElementById('destaques').hidden && !document.querySelector('.dt-ponto')"), "o destaque continua ligado em Governador")
        esperar(pg, "document.querySelectorAll('#slist .p-cor').length>=27", 15)
        if fotos:
            pg.screenshot(path=fotos / f"{nome}-gov-{largura}-{tema}.png", full_page=True)
    if nome == "index":
        pg.click("#presSummary button")
        ok(js("[...document.querySelectorAll('.pres-extra')].every(r=>r.checkVisibility())"), "os demais candidatos não abrem")
    ruins = js(CONTRASTE)
    ok(not ruins, "contraste abaixo do mínimo", ruins[:6])
    ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral com tudo aberto")
    ok(not js("[...document.querySelectorAll('.apuracao .num')].filter(e=>e.getBoundingClientRect().height>parseFloat(getComputedStyle(e).lineHeight)*1.5).length"), "percentual do resultado quebrado em duas linhas")
    # fonte que não carregou: a letra reserva pode ser bem mais larga (é o que o CI usa)
    pg.add_style_tag(content=':root:root:root{--fonte-titulo:Verdana,"DejaVu Sans"!important;--fonte-texto:Verdana,"DejaVu Sans"!important}')
    ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral com a letra reserva")
    vaza = js("[...document.querySelectorAll('.tile text')].filter(t=>t.getBBox().width>t.parentNode.querySelector('rect').getBBox().width).map(t=>t.textContent)")
    ok(not vaza, "texto maior que o quadrado do mapa", vaza[:6])
    # espaço de texto aumentado pelo leitor (WCAG 1.4.12), nas larguras em que já estourou
    pg.add_style_tag(content="*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}")
    for w in ({320: (320, 412), 412: (600, 640, 683), 1366: (800, 1024, 1366)}[largura]):
        pg.set_viewport_size({"width": w, "height": 900})
        ok(js("document.documentElement.scrollWidth<=innerWidth"), "rolagem lateral com o texto mais espaçado", f"{w} px")
    antes = js("getComputedStyle(document.body).backgroundColor")
    pg.click(".theme-toggle")
    ok(js("getComputedStyle(document.body).backgroundColor") != antes, "o botão de tema não troca o tema")
    pg.wait_for_timeout(100)  # entrega das últimas violações de CSP
    ctx.close()
    return falhas


def sem_json(nav, base, largura, tema, fotos, violacoes, nome, url):
    """Com data/*.json fora do ar, a página tem de avisar (.sem-dado) e não ficar em "Carregando"."""
    ctx = nav.new_context(viewport={"width": largura, "height": LARGURAS[largura]}, color_scheme=tema,
                          has_touch=largura < 800, reduced_motion="reduce")
    livres = (base, "https://unpkg.com/leaflet@") if nome == "mapa" else (base,)

    def rota(r):
        u = r.request.url
        json_do_site = u.startswith(base + "/data/") and u.split("?")[0].endswith(".json")
        r.continue_() if u.startswith(livres) and not json_do_site else r.abort()

    ctx.route("**/*", rota)
    vigiar(ctx, violacoes)
    pg = ctx.new_page()
    pg.goto(base + url)
    try:
        pg.locator(".sem-dado:visible").first.wait_for(timeout=2000)
    except Exception:  # não apareceu: a conferência abaixo diz
        pass
    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
    falhas = []
    if not pg.evaluate("[...document.querySelectorAll('.sem-dado')].some(e=>e.checkVisibility())"):
        falhas.append("sem JSON, nenhum aviso .sem-dado visível")
    presos = pg.evaluate("""[...document.querySelectorAll('main *')].filter(e=>e.checkVisibility()&&/^Carregando/.test(e.textContent.trim()))
        .map(e=>e.id||e.parentNode.id||e.tagName)""")
    if presos:
        falhas.append(f"sem JSON, 'Carregando' que nunca termina: {presos[:4]}")
    if fotos:
        pg.screenshot(path=fotos / f"{nome}-sem-json-{largura}-{tema}.png", full_page=True)
    ctx.close()
    return falhas


# páginas que buscam data/*.json com fetch
COM_JSON = ("2turno", "analise", "mapa")

# nome, endereço e o que esperar antes de medir
PAGINAS = [
    ("2turno", "/2turno.html", "document.querySelectorAll('#crescRows tr').length===27"),
    ("index", "/index.html", "document.querySelectorAll('#govRows tr').length===21 && document.querySelectorAll('#hemCam circle').length===513"),
    ("analise", "/analise.html", "document.querySelectorAll('#bnRows tr').length===28 && document.querySelectorAll('#transfRows tr').length>8"),
    ("mapa", "/mapa.html", "document.querySelectorAll('.uf-label').length>20 && document.querySelectorAll('#slist .sr').length>=27"),
    ("politico", "/politico.html?id=280002542548", "document.querySelector('#candidaturasContent table')"),
    ("politico-nota", "/politico.html?id=190002543380", "document.querySelector('#resultadoContent .note')"),
    ("politico-sem-id", "/politico.html", "document.querySelector('main>.note')"),
    ("privacidade", "/privacidade.html", "document.querySelectorAll('main section').length===4"),
]


def uma_largura(largura, raiz, fotos, csp):
    from playwright.sync_api import sync_playwright
    s, base = servir(raiz, csp)
    res = {"casos": {}, "csp": {}, "avisos": {}}
    with sync_playwright() as p:
        nav = p.chromium.launch()
        for tema in TEMAS:
            casos = [("2turno (detalhes)", "/2turno.html", testar, ())]
            casos += [(n, u, comum, (n, u, e)) for n, u, e in PAGINAS]
            casos += [(f"{n} (sem JSON)", u, sem_json, (n, u)) for n, u, _ in PAGINAS if n in COM_JSON]
            for nome, url, teste, extra in casos:
                chave = f"{largura} {tema} {nome}"
                trava = migrada(arquivo_de(raiz, url))
                violacoes = {"eventos": [], "console": []}
                try:
                    falhas = teste(nav, base, largura, tema, fotos, violacoes, *extra)
                except Exception as e:
                    falhas = [f"parou: {str(e).splitlines()[0]}"]
                vistas = list(dict.fromkeys(violacoes["eventos"] or violacoes["console"]))
                if teste is sem_json and not trava:
                    res["avisos"][chave], falhas = falhas, []
                if trava:
                    falhas += [f"CSP: {v}" for v in vistas[:8]]
                res["casos"][chave] = falhas
                res["csp"][chave] = {"migrada": trava, "violacoes": vistas}
        nav.close()
    s.shutdown()
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--raiz", type=Path, default=Path(__file__).resolve().parent.parent / "public")
    ap.add_argument("--fotos", type=Path)
    ap.add_argument("--json", action="store_true", help='saída em JSON: {"casos", "csp", "avisos"}')
    a = ap.parse_args()
    if a.fotos:
        a.fotos.mkdir(parents=True, exist_ok=True)
    try:
        csp = politica_csp()
    except (OSError, subprocess.CalledProcessError) as e:
        print(f"Não consegui ler a política com 'node csp.js' (o Node está instalado?): {e}", file=sys.stderr)
        return 2
    res = {"casos": {}, "csp": {}, "avisos": {}}
    n = len(LARGURAS)
    with ProcessPoolExecutor(n) as grupo:
        for parte in grupo.map(uma_largura, LARGURAS, [a.raiz.resolve()] * n, [a.fotos] * n, [csp] * n):
            for chave in res:
                res[chave].update(parte[chave])
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=1))
    else:
        for k, f in res["casos"].items():
            print(f"{'ok   ' if not f else 'FALHA'} {k}")
            for x in f:
                print("       -", x)
            for x in res["avisos"].get(k, []):
                print("       aviso (não migrada):", x)
        por_pagina = {}  # maior número de violações numa carga da página
        for k, v in res["csp"].items():
            nome = k.split()[2]
            tipo = "migradas" if v["migrada"] else "não migradas, só relatório"
            grupo = por_pagina.setdefault(tipo, {})
            grupo[nome] = max(grupo.get(nome, 0), len(v["violacoes"]))
        for tipo, paginas in por_pagina.items():
            print(f"CSP ({tipo}): " + ", ".join(f"{p} {q}" for p, q in paginas.items()))
    return 1 if any(res["casos"].values()) else 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
