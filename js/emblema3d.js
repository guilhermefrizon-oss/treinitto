// Emblema em tela cheia: inclina com o dedo (ou o mouse) e um brilho corre pelo metal.
// Fica fora do #app, como as perguntas de dialogo.js.
const MAX = 32;   // inclinação máxima, em graus

export function verEmblema({ html, mascara, nome, texto, rodape, ganho, fechar }) {
  if (document.querySelector('.emb')) return;
  const antes = document.activeElement;
  const d = document.createElement('dialog');
  d.className = `emb ${ganho ? '' : 'emb--off'}`;
  d.setAttribute('aria-labelledby', 'emb-nome');
  d.innerHTML = `<button type="button" class="icon-btn emb__x" aria-label="Fechar">${fechar}</button>
    <div class="emb__palco"><div class="emb__peca">${html}${ganho ? '<i class="emb__luz"></i>' : ''}</div></div>
    <div class="emb__texto"><h2 class="display" id="emb-nome"></h2><p></p><small></small></div>`;
  d.querySelector('h2').textContent = nome;
  d.querySelector('p').textContent = texto;
  d.querySelector('small').textContent = rodape;
  const palco = d.querySelector('.emb__palco'), peca = d.querySelector('.emb__peca');
  // O brilho só aparece em cima do desenho, nunca no fundo transparente.
  peca.style.setProperty('--forma', `url("${mascara}")`);

  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0, y = 0, vx = 0, vy = 0, alvoX = 0, alvoY = 0, raf = 0, ultimo = 0, preso = null, inicio = null;
  let passeio = calmo ? 0 : performance.now();   // ao abrir, dá uma balançada sozinho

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

  const fim = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('hashchange', fim);
    d.close(); d.remove();
    if (antes?.isConnected) antes.focus({ preventScroll: true });
  };
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.emb__x')) fim(); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); fim(); });
  d.addEventListener('keydown', (e) => e.stopPropagation());
  window.addEventListener('hashchange', fim);
  document.body.append(d);
  d.showModal();
  anda();
}
