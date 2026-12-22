#!/usr/bin/env python3
"""Conferência automática do Treinitto (ver CONFERIR.md).
Uso: python3 tools/conferir.py        (precisa de: pip install playwright && playwright install chromium)
Sobe um servidor local, abre o app em 390 e 360 px e confere erros, cortes, salvamento e o fluxo do treino."""
import datetime, http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H); PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{PORT}/'

t = datetime.date.today(); day = lambda n: (t - datetime.timedelta(days=n)).isoformat()
ex = lambda i, l: {'exerciseId': i, 'sets': [{'load': x, 'reps': 10} for x in l]}
HIST = [{'at': 2, 'date': day(0), 'lessonId': 'u1-ea', 'title': 'A', 'level': 'normal', 'xp': 50, 'minutes': 40, 'results': [ex('leg-press', [120, 120])]},
        {'at': 1, 'date': day(5), 'lessonId': 'u1-eb', 'title': 'B', 'level': 'normal', 'xp': 50, 'minutes': 40, 'results': [ex('leg-press', [100])]}]
SEED = """([h])=>{const k='treinitto:profile';const p=JSON.parse(localStorage.getItem(k));p.goal='massa';p.plan='evo';p.seenHelp=true;p.splits=[{from:1,split:'evo'}];p.completedLessons=['u1-eb'];p.lessonStars={'u1-eb':3};localStorage.setItem(k,JSON.stringify(p));localStorage.setItem('treinitto:history',JSON.stringify(h))}"""
ROUTES = ['trilha', 'treino/u1-ea/normal', 'treinos', 'liga', 'perfil', 'perfil/ajustes', 'perfil/conquistas', 'perfil/backup', 'perfil/semana', 'perfil/visual', 'objetivo']
OVER = """()=>{const W=document.documentElement.clientWidth,bad=[];document.querySelectorAll('#app *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('.path,.confetti,.evo__stages,.stages,.evo-stage,.evo'))bad.push(e.tagName+'.'+String(e.className).slice(0,28))});return bad.slice(0,4)}"""
SMALL = """()=>[...new Set([...document.querySelectorAll('#app button,#app a,#app summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.height<34||r.width<34)&&!e.closest('.ex-dots,.days')}).map(e=>(e.dataset.action||e.tagName)))].slice(0,5)"""
falhas = []; ok = lambda n: print('  ok ', n)
def falha(n, d=''): falhas.append(n); print('  FALHA', n, d)

def novo(b, W, color='light'):
    c = b.new_context(viewport={'width': W, 'height': 780}, service_workers='block', color_scheme=color)
    pg = c.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.on('dialog', lambda d: d.accept())
    for pat in ('**/*youtube*/**', '**/www.gstatic.com/**', '**/i.ytimg.com/**'): pg.route(pat, lambda r: r.abort())
    pg.goto(B + '#/trilha'); pg.wait_for_timeout(500); pg.evaluate(SEED, [HIST]); pg.reload(); pg.wait_for_timeout(700)
    return c, pg

with sync_playwright() as p:
    b = p.chromium.launch()
    for W, cor in ((390, 'light'), (360, 'light'), (390, 'dark')):
        print(f'\n== Telas em {W}px ({cor})')
        c, pg = novo(b, W, cor)
        for r in ROUTES:
            pg.goto(B + '#/' + r); pg.wait_for_timeout(350)
            o = pg.evaluate(OVER)
            if o: falha(f'{r}: algo passa da borda', o)
            s = pg.evaluate(SMALL)
            if s: falha(f'{r}: botão pequeno demais (<34px)', s)
        if pg.errs: falha('erros de JavaScript', pg.errs)
        else: ok('nenhuma tela com erro de JavaScript')
        c.close()

    print('\n== Fluxo do treino e salvamento (390px)')
    c, pg = novo(b, 390)
    pg.click('.node--current'); pg.wait_for_timeout(400)
    n = pg.locator('[data-action=mark-ex-done]').count()
    if n < 3: falha('lista sem botões ✓', n)
    pg.locator('[data-action=mark-ex-done]').first.click(); pg.wait_for_timeout(250)
    if pg.locator('.rest, .timer-ring, [data-action=skip-rest]').count(): falha('cronômetro apareceu ao tocar no ✓')
    else: ok('✓ rápido não dispara cronômetro')
    pg.locator('[data-action=go-exercise]').first.click(); pg.wait_for_timeout(400)
    dots = pg.eval_on_selector_all('.ex-dots button', 'e=>e.map(x=>x.className)')
    if dots and 'on' in ' '.join(dots): ok('barras de progresso mostram o feito')
    else: falha('barras de progresso não refletem o ✓', dots)
    sess = pg.evaluate("localStorage.getItem('treinitto:session')")
    if sess: ok('treino em andamento fica salvo')
    else: falha('treino em andamento não foi salvo')
    # treino esquecido: envelhece 20h e abre de novo em outro contexto
    st = json.loads(sess); st['savedAt'] -= 20 * 3600 * 1000; st['startedAt'] = (st.get('startedAt') or 0) - 20 * 3600 * 1000
    pg.evaluate("(s)=>localStorage.setItem('treinitto:session',s)", json.dumps(st))
    state = c.storage_state(); c.close()
    c = b.new_context(viewport={'width': 390, 'height': 780}, service_workers='block', storage_state=state); pg = c.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.on('dialog', lambda d: d.accept())
    for pat in ('**/*youtube*/**', '**/www.gstatic.com/**', '**/i.ytimg.com/**'): pg.route(pat, lambda r: r.abort())
    pg.goto(B + '#/trilha'); pg.wait_for_timeout(800)
    if pg.locator('text=Treino não finalizado').count(): ok('treino de ontem não some e mostra aviso')
    else: falha('treino com séries feitas foi descartado depois de 20h')
    pg.click('[data-action=finish-now]'); pg.wait_for_timeout(800)
    h = json.loads(pg.evaluate("localStorage.getItem('treinitto:history')"))
    if h and h[0]['date'] == day(1): ok('treino salvo no histórico com a data de ontem')
    else: falha('treino não entrou no histórico com a data certa', h[:1])
    if '#/concluido' in pg.url: ok('abriu a tela de concluído')
    else: falha('não abriu a tela de concluído', pg.url)
    pg.goto(B + '#/trilha'); pg.wait_for_timeout(500)
    if pg.locator('.node--done').count() >= 2 and pg.locator('.stars').count(): ok('trilha mostra o treino feito com estrelas')
    else: falha('trilha não marcou o treino como feito')
    if pg.errs: falha('erros de JavaScript no fluxo', pg.errs)
    c.close()

    print('\n== Fechar a semana')
    c, pg = novo(b, 390)
    pg.evaluate("()=>{const k='treinitto:profile';const p=JSON.parse(localStorage.getItem(k));p.completedLessons=['u1-eb','u1-ec'];localStorage.setItem(k,JSON.stringify(p))}"); pg.reload(); pg.wait_for_timeout(700)
    if pg.locator('[data-action=close-week]').count(): ok('botão Fechar a semana aparece com 2 treinos feitos')
    else: falha('botão Fechar a semana não apareceu')
    else_ = pg.locator('[data-action=close-week]')
    if else_.count():
        else_.click(); pg.wait_for_timeout(400)
        if pg.locator('.node--skipped').count(): ok('treinos que faltavam viraram "pulado"')
        else: falha('nenhum treino virou pulado')
        if pg.locator('text=Semana 2').count(): ok('semana 2 abriu')
        else: falha('semana 2 não abriu')
    c.close(); b.close()
srv.shutdown()
print('\n' + ('TUDO CERTO' if not falhas else f'{len(falhas)} PROBLEMA(S): ' + '; '.join(falhas)))
raise SystemExit(1 if falhas else 0)
