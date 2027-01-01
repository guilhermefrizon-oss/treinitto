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
SEED = """([h])=>{const k='treinitto:profile';const p=JSON.parse(localStorage.getItem(k));p.goal='massa';p.nivelTreino='meio';p.weights=[{date:'2026-01-01',kg:75}];p.plan='evo';p.seenHelp=true;p.homeView='trail';p.weekAsked=new Date().toLocaleDateString('sv-SE');p.splits=[{from:1,split:'evo'}];p.completedLessons=['u1-eb'];p.lessonStars={'u1-eb':3};localStorage.setItem(k,JSON.stringify(p));localStorage.setItem('treinitto:history',JSON.stringify(h))}"""
ROUTES = ['trilha', 'treino/u1-ea/normal', 'treinos', 'treinos/recordes', 'treinos/historico', 'treinos/historico/2', 'perfil/galeria', 'treinos/evolucao', 'liga', 'perfil', 'perfil/ajustes', 'perfil/conquistas', 'perfil/conquistas/treinos', 'perfil/backup', 'perfil/semana', 'perfil/visual', 'objetivo', 'fichas', 'fichas/montar', 'fichas/evo', 'fichas/evo/EA']
OVER = """()=>{const W=document.documentElement.clientWidth,bad=[];document.querySelectorAll('#app *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('.path,.shop-tabs,.confetti,.evo__stages,.stages,.evo-stage,.evo'))bad.push(e.tagName+'.'+String(e.className).slice(0,28))});return bad.slice(0,4)}"""
SMALL = """()=>[...new Set([...document.querySelectorAll('#app button,#app a,#app summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.height<34||r.width<34)&&!e.closest('.ex-dots,.days')}).map(e=>(e.dataset.action||e.tagName)))].slice(0,5)"""
# Responde "sim" às perguntas do app (js/dialogo.js).
SIM = "new MutationObserver(()=>document.querySelector('.dlg [data-dlg=sim]')?.click()).observe(document,{childList:true,subtree:true})"
falhas = []; ok = lambda n: print('  ok ', n)
def falha(n, d=''): falhas.append(n); print('  FALHA', n, d)

def novo(b, W, color='light'):
    c = b.new_context(viewport={'width': W, 'height': 780}, service_workers='block', color_scheme=color)
    pg = c.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.add_init_script(SIM); pg.on('dialog', lambda d: (falha('abriu janela do celular', d.message), d.accept()))
    for pat in ('**/*youtube*/**', '**/www.gstatic.com/**', '**/i.ytimg.com/**'): pg.route(pat, lambda r: r.abort())
    pg.goto(B + '#/trilha'); pg.wait_for_timeout(500); pg.evaluate(SEED, [HIST]); pg.reload(); pg.wait_for_timeout(700)
    return c, pg

import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import emblemas
if emblemas.lista() == json.load(open(ROOT + '/assets/badges/lista.json')): ok('lista dos emblemas em dia')
else: falha('lista dos emblemas desatualizada: rode python3 tools/emblemas.py')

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
    pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.add_init_script(SIM); pg.on('dialog', lambda d: (falha('abriu janela do celular', d.message), d.accept()))
    for pat in ('**/*youtube*/**', '**/www.gstatic.com/**', '**/i.ytimg.com/**'): pg.route(pat, lambda r: r.abort())
    pg.goto(B + '#/trilha'); pg.wait_for_timeout(800)
    if 'Ontem ·' in pg.inner_text('.resume-bar') or day(1)[8:] + '/' in pg.inner_text('.resume-bar'): ok('barra mostra o dia em que o treino começou')
    else: falha('barra sem o dia de início', pg.inner_text('.resume-bar'))
    if pg.locator('.sheet [data-action=save-stale]').count(): ok('treino de ontem não some e abre o popup')
    else: falha('treino com séries feitas foi descartado depois de 20h')
    pg.click('.sheet [data-action=close-popup]:not(.sheet-backdrop)'); pg.wait_for_timeout(300)
    if pg.locator('[data-action=save-stale]').count() == 0 and pg.evaluate("localStorage.getItem('treinitto:session')"): ok('"Agora não" fecha o popup e mantém o treino')
    else: falha('"Agora não" não funcionou')
    for de in ('trilha', 'perfil'):
        pg.goto(B + '#/' + de); pg.wait_for_timeout(500); pg.evaluate('window.scrollTo(0, 9999)')
        pg.click('[data-action=show-in-trail]'); pg.wait_for_timeout(1200)
        box = pg.locator('.node--current').bounding_box()
        if '#/trilha' in pg.url and box and 0 < box['y'] < 700: ok(f'tocar no texto da barra (em {de}) mostra o treino na trilha')
        else: falha(f'toque no texto da barra não levou ao treino (de {de})', (pg.url, box))
    pg.reload(); pg.wait_for_timeout(800)
    pg.click('[data-action=save-stale]'); pg.wait_for_timeout(800)
    h = json.loads(pg.evaluate("localStorage.getItem('treinitto:history')"))
    if h and h[0]['date'] == day(1): ok('treino salvo no histórico com a data de ontem')
    else: falha('treino não entrou no histórico com a data certa', h[:1])
    if '#/concluido' in pg.url: ok('abriu a tela de concluído')
    else: falha('não abriu a tela de concluído', pg.url)
    try:
        pg.wait_for_selector('.emb--festa', timeout=3000)
        ms = pg.evaluate("Math.max(...document.querySelector('.emb--festa').getAnimations({subtree:true}).map(a=>a.effect.getComputedTiming().endTime))")
        if ms <= 1000: ok(f'conquista nova aparece no fim do treino, em {ms:.0f} ms')
        else: falha('animação da conquista passou de 1 segundo', ms)
        pg.click('.emb__ok'); pg.wait_for_timeout(200)
        if pg.locator('.emb').count(): falha('Continuar não fechou a conquista')
    except Exception as e: falha('conquista nova não apareceu no fim do treino', str(e)[:120])
    pg.goto(B + '#/trilha'); pg.wait_for_timeout(500)
    if pg.locator('.node--done').count() >= 2 and pg.locator('.stars').count(): ok('trilha mostra o treino feito com estrelas')
    else: falha('trilha não marcou o treino como feito')
    if pg.errs: falha('erros de JavaScript no fluxo', pg.errs)
    c.close()

    print('\n== Semana em lista (390px)')
    c, pg = novo(b, 390)
    pg.evaluate("()=>{const k='treinitto:profile';const p=JSON.parse(localStorage.getItem(k));delete p.homeView;localStorage.setItem(k,JSON.stringify(p))}"); pg.reload(); pg.wait_for_timeout(700)
    if pg.locator('.wk--now .wk__card').count() == 1 and pg.locator('.wk--done .stars').count(): ok('lista mostra o treino da vez em destaque e o feito com estrelas')
    else: falha('lista da semana incompleta')
    o = pg.evaluate(OVER.replace('.path,', '.path,.cover,'))
    if o: falha('lista: algo passa da borda', o)
    pg.click('.wk--now .wk__card'); pg.wait_for_timeout(400)
    if pg.locator('.sheet, [data-action=start-workout]').count(): ok('tocar no cartão abre o treino')
    else: falha('cartão não abriu o treino')
    pg.goto(B + '#/perfil'); pg.wait_for_timeout(500); pg.click('[data-action=toggle-home]'); pg.wait_for_timeout(300)
    pg.click('.bottom-nav a[href="#/trilha"]'); pg.wait_for_timeout(500)
    if pg.locator('.path .node').count(): ok('opção do Perfil volta para a trilha')
    else: falha('opção do Perfil não trocou a tela')
    if pg.errs: falha('erros de JavaScript na lista', pg.errs)
    c.close()

    print('\n== Treino parado há mais de 3 dias')
    c, pg = novo(b, 390)
    pg.click('.node--current'); pg.wait_for_timeout(400)
    pg.locator('[data-action=mark-ex-done]').first.click(); pg.wait_for_timeout(250)
    st = json.loads(pg.evaluate("localStorage.getItem('treinitto:session')"))
    st['savedAt'] -= 4 * 86400 * 1000; st['startedAt'] -= 4 * 86400 * 1000
    # grava depois que a página antiga fecha, para ela não sobrescrever
    pg.add_init_script("if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('treinitto:session',%s)}" % json.dumps(json.dumps(st)))
    pg.reload(); pg.wait_for_timeout(1000)
    h = json.loads(pg.evaluate("localStorage.getItem('treinitto:history')"))
    if len(h) == 3 and h[0]['date'] == day(4) and h[0]['results']: ok('foi para o histórico com a data original')
    else: falha('treino antigo não foi salvo no histórico', h[:1])
    if not pg.evaluate("localStorage.getItem('treinitto:session')") and '#/trilha' in pg.url: ok('ficou na trilha, sem sessão pendurada')
    else: falha('sessão antiga continuou aberta', pg.url)
    if pg.errs: falha('erros de JavaScript no salvamento automático', pg.errs)
    c.close()

    print('\n== Fechar a semana')
    c, pg = novo(b, 390)
    if pg.locator('[data-action=ask-week]').count(): ok('link Fechar semana aparece no cartão')
    else: falha('link Fechar semana não apareceu')
    # domingo que vem: o popup abre sozinho e "Ainda não" vale até o outro domingo
    sun = t + datetime.timedelta(days=(6 - t.weekday()) % 7 or 7)
    def abre(d):
        pg.clock.set_fixed_time(datetime.datetime.combine(d, datetime.time(12))); pg.reload(); pg.wait_for_timeout(700)
        return pg.locator('.sheet [data-action=close-week]').count()
    if abre(sun): ok('popup abre no domingo')
    else: falha('popup não abriu no domingo')
    if abre(sun + datetime.timedelta(days=1)): ok('sem resposta, aparece na próxima abertura')
    else: falha('popup sumiu sem resposta')
    pg.click('[data-action=week-no]'); pg.wait_for_timeout(300)
    if not abre(sun + datetime.timedelta(days=2)): ok('depois de "Ainda não", não volta na semana')
    else: falha('popup voltou depois de respondido')
    if abre(sun + datetime.timedelta(days=7)):
        ok('volta no domingo seguinte'); pg.click('.sheet [data-action=close-week]'); pg.wait_for_timeout(400)
        if pg.locator('.node--skipped').count(): ok('treinos que faltavam viraram "pulado"')
        else: falha('nenhum treino virou pulado')
        if pg.locator('text=Semana 2').count(): ok('semana 2 abriu')
        else: falha('semana 2 não abriu')
    else: falha('popup não voltou no domingo seguinte')
    if pg.errs: falha('erros de JavaScript ao fechar a semana', pg.errs)
    c.close(); b.close()
srv.shutdown()
print('\n' + ('TUDO CERTO' if not falhas else f'{len(falhas)} PROBLEMA(S): ' + '; '.join(falhas)))
raise SystemExit(1 if falhas else 0)
