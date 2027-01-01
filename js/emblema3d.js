// Emblema em tela cheia: inclina com o dedo (ou o mouse) e um brilho corre pelo metal.
// Com `festa`, é a conquista nova no fim do treino: gira como moeda e ganha cor, tudo em até 1 segundo.
// Fica fora do #app, como as perguntas de dialogo.js.
const MAX = 32;   // inclinação máxima, em graus

// festa: { apagado: html do emblema cinza, metal, raridade: 0 a 5, outros: html dos demais ganhos }
export function verEmblema({ html, mascara, nome, texto, rodape, ganho, fechar, festa = null, aoFechar }) {
  if (document.querySelector('.emb')) return;
  const antes = document.activeElement;
  const d = document.createElement('dialog');
  d.className = `emb ${ganho ? '' : 'emb--off'} ${festa ? `emb--festa bdg--${festa.metal}` : ''}`;
  d.setAttribute('aria-labelledby', 'emb-nome');
  d.innerHTML = `${festa ? '' : `<button type="button" class="icon-btn emb__x" aria-label="Fechar">${fechar}</button>`}
    <div class="emb__palco">${festa ? '<i class="emb__raios"></i><i class="emb__onda"></i>' : ''}<div class="emb__peca"><div class="emb__giro">${html}${ganho ? '<i class="emb__luz"></i>' : ''}${festa ? `<div class="emb__cinza">${festa.apagado}</div><i class="emb__risco"><b></b></i>` : ''}</div></div></div>
    <div class="emb__texto"><h2 class="display" id="emb-nome"></h2><p></p><small></small></div>
    ${festa?.outros ? `<div class="emb__outros">${festa.outros}</div>` : ''}
    ${festa ? '<button type="button" class="btn btn--primary emb__ok">Continuar</button>' : ''}`;
  d.querySelector('h2').textContent = nome;
  d.querySelector('p').textContent = texto;
  d.querySelector('small').textContent = rodape;
  const palco = d.querySelector('.emb__palco'), peca = d.querySelector('.emb__peca');
  // O brilho só aparece em cima do desenho, nunca no fundo transparente.
  peca.style.setProperty('--forma', `url("${mascara}")`);

  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0, y = 0, vx = 0, vy = 0, alvoX = 0, alvoY = 0, raf = 0, ultimo = 0, preso = null, inicio = null;
  let passeio = calmo || festa ? 0 : performance.now();   // ao abrir, dá uma balançada sozinho

  // Mola: segue o dedo e, ao soltar, volta ao centro passando um pouco do ponto.
  const quadro = (t) => {
    const dt = Math.min(0.032, (t - (ultimo || t - 16)) / 1000); ultimo = t;
    if (passeio) {
      const s = (t - passeio) / 1600;
      if (s >= 1) { passeio = 0; alvoX = alvoY = 0; } else { alvoX = Math.sin(s * Math.PI * 2) * 0.6; alvoY = Math.sin(s * Math.PI) * -0.25; }
    }
    if (calmo) { x = alvoX; y = alvoY; } else {
      vx += ((alvoX - x) * 170 - vx * 15) * dt; x += vx * dt;
      vy += ((alvoY - y) * 170 - vy * 15) * dt; y += vy * dt;
    }
    peca.style.setProperty('--rx', `${(-y * MAX).toFixed(2)}deg`);
    peca.style.setProperty('--ry', `${(x * MAX).toFixed(2)}deg`);
    peca.style.setProperty('--x', x.toFixed(3));
    peca.style.setProperty('--y', y.toFixed(3));
    peca.style.setProperty('--forca', Math.min(1, Math.hypot(x, y) * 1.6).toFixed(3));
    const parado = !passeio && Math.abs(alvoX - x) + Math.abs(alvoY - y) + Math.abs(vx) + Math.abs(vy) < 0.002;
    raf = parado ? 0 : requestAnimationFrame(quadro);
  };
  const anda = () => { if (!raf) { ultimo = 0; raf = requestAnimationFrame(quadro); } };
  const lim = (n) => Math.max(-1, Math.min(1, n));
  const mira = (dx, dy) => { passeio = 0; alvoX = lim(dx); alvoY = lim(dy); anda(); };

  palco.addEventListener('pointerdown', (e) => {
    if (preso !== null) return;
    preso = e.pointerId; inicio = [e.clientX - alvoX * 150, e.clientY - alvoY * 150];
    passeio = 0;
    palco.setPointerCapture(e.pointerId);
  });
  palco.addEventListener('pointermove', (e) => {
    if (preso === e.pointerId) mira((e.clientX - inicio[0]) / 150, (e.clientY - inicio[1]) / 150);
    else if (preso === null && e.pointerType === 'mouse') {
      const r = palco.getBoundingClientRect();
      mira(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    }
  });
  const solta = (e) => { if (preso === e.pointerId) { preso = null; mira(0, 0); } };
  palco.addEventListener('pointerup', solta);
  palco.addEventListener('pointercancel', solta);
  palco.addEventListener('pointerleave', () => { if (preso === null) mira(0, 0); });

  // Os tempos da festa (ms). Nada passa de 1000.
  const anims = [];
  const anima = (el, quadros, inicio, dura, easing = 'ease-out', fill = 'both') => { if (el) anims.push(el.animate(quadros, { delay: inicio, duration: dura, easing, fill })); };
  const festeja = () => {
    const q = (c) => d.querySelector(c);
    anima(q('.emb__giro'), [
      { transform: 'perspective(900px) rotateY(-630deg) scale(.3)', opacity: 0, easing: 'linear' },
      { opacity: 1, offset: .12, easing: 'linear' },
      { transform: 'perspective(900px) rotateY(-90deg) scale(.92)', offset: .6, easing: 'cubic-bezier(.2, .7, .4, 1)' },   // de lado: aqui o cinza vira cor
      { transform: 'perspective(900px) rotateY(0deg) scale(1.1)', offset: .84, easing: 'ease-in-out' },
      { transform: 'perspective(900px) rotateY(0deg) scale(1)', opacity: 1 }], 0, 750, 'linear');
    anima(q('.emb__cinza'), [{ opacity: 1 }, { opacity: 0 }], 450, 1, 'linear');
    anima(q('.emb__raios'), [{ opacity: 0, transform: 'scale(.3) rotate(-25deg)' }, { opacity: 1, transform: 'none' }], 500, 500);
    anima(q('.emb__onda'), [{ opacity: .9, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(1.35)' }], 580, 380, 'ease-out', 'forwards');
    anima(q('.emb__risco b'), [{ transform: 'translateX(-130%)' }, { transform: 'translateX(130%)' }], 600, 400, 'ease-in-out');
    anima(q('.emb__texto'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 560, 260);
    const outros = [...d.querySelectorAll('.emb__outros > *')];
    outros.forEach((el, i) => anima(el, [{ opacity: 0, transform: 'rotateY(-180deg) scale(.4)' }, { opacity: 1, transform: 'none' }], 640 + (i / outros.length) * 140, 220));
    anima(q('.emb__ok'), [{ opacity: 0 }, { opacity: 1 }], 750, 250);
    // Fagulhas na cor do metal: quanto mais rara, mais fagulhas.
    const n = 10 + festa.raridade * 5;
    for (let i = 0; i < n; i += 1) {
      const f = document.createElement('i'); f.className = 'emb__fagulha';
      f.style.background = `var(--b${1 + (i % 3)})`;
      peca.before(f);   // atrás do emblema
      const a = (i / n) * Math.PI * 2 + Math.random() * .4, r = 165 + Math.random() * 75;
      const para = (k, e) => `translate(${Math.cos(a) * r * k}px, ${Math.sin(a) * r * k}px) rotate(${k * 300}deg) scale(${e})`;
      anima(f, [{ opacity: 1, transform: para(.5, 1) }, { opacity: 1, offset: .6 }, { opacity: 0, transform: para(1, .4) }], 560, 440, 'cubic-bezier(.1, .7, .4, 1)', 'forwards');
    }
  };
  // Tocar pula a animação.
  d.addEventListener('pointerdown', () => anims.forEach((a) => a.finish()));

  const fim = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('hashchange', fim);
    d.close(); d.remove();
    aoFechar?.();
    if (antes?.isConnected) antes.focus({ preventScroll: true });
  };
  d.addEventListener('click', (e) => { if ((!festa && e.target === d) || e.target.closest('.emb__x, .emb__ok')) fim(); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); fim(); });
  d.addEventListener('keydown', (e) => e.stopPropagation());
  window.addEventListener('hashchange', fim);
  document.body.append(d);
  d.showModal();
  if (festa) { d.querySelector('.emb__ok').focus({ preventScroll: true }); if (!calmo) festeja(); } else anda();
}
