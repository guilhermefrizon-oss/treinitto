"""Gera o ícone do app e as telas de abertura a partir do desenho em js/treinitto.js.
Uso: python3 tools/arte.py   (depois suba a versão em sw.js)"""
import functools, glob, http.server, os, re, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUNDO = '#FFC61E'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'
# altura da barra do alto por tela (pontos): a imagem do iPhone cobre a tela toda, o app começa abaixo dela
BARRA = {(393, 852): 59, (430, 932): 59, (402, 874): 62, (440, 956): 62, (375, 667): 20}
with sync_playwright() as p:
    exe = '/opt/pw-browsers/chromium'
    b = p.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    pg = b.new_page(); pg.goto(U + 'js/game.js')
    rosto, abre = pg.evaluate("import('/js/treinitto.js').then(m => [m.rostoSvg(), m.aberturaSvg({}, false)])")
    icone = lambda caixa, rx: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="{rx}" fill="{FUNDO}"/><clipPath id="c"><rect width="512" height="512" rx="{rx}"/></clipPath><g clip-path="url(#c)"><svg width="512" height="512" viewBox="{caixa}">{rosto}</svg></g></svg>'
    CAIXA, FOLGA = '72 54 130 130', '58 42 158 158'
    for f in ('icon.svg', 'icon-app.svg'): open(f'{RAIZ}/assets/{f}', 'w').write(icone(CAIXA, 112))
    open(f'{RAIZ}/assets/abertura.svg', 'w').write(re.sub(r'^<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', abre))
    for f, lado, caixa, rx in (('apple-touch-icon', 180, CAIXA, 0), ('favicon-32', 32, CAIXA, 112), ('icon-192', 192, CAIXA, 112), ('icon-512', 512, CAIXA, 112), ('icon-maskable-512', 512, FOLGA, 0)):
        pg = b.new_page(viewport={'width': lado, 'height': lado})
        pg.set_content(f'<style>*{{margin:0}}svg{{display:block}}body>svg{{width:{lado}px;height:{lado}px}}</style>' + icone(caixa, rx))
        pg.screenshot(path=f'{RAIZ}/assets/icons/{f}.png', omit_background=rx > 0); pg.close()
    html = open(f'{RAIZ}/index.html').read()
    for arq, w, h, d in re.findall(r'(splash-\d+x\d+)\.png" media="\(device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)', html):
        w, h = int(w), int(h); topo = BARRA.get((w, h), 47)
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=int(d)); pg.goto(U + 'manifest.json')
        # só a abertura, sem o app: mesmo HTML e CSS do index.html
        pg.set_content(f'<link rel="stylesheet" href="{U}css/style.css"><style>.abertura{{padding-top:{topo}px}}</style>' + re.search(r'<div id="abertura".*', html).group(0).replace('assets/', U + 'assets/'))
        pg.evaluate("document.fonts.load('800 44px \"Baloo 2\"').then(() => Promise.all([...document.images].map(i => i.decode())))")
        pg.screenshot(path=f'{RAIZ}/assets/splash/{arq}.png'); pg.close()
    b.close()
