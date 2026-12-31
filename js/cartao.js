// Cartão do treino: imagem de 1080 x 1350 com o Treinitto tirando selfie, os números do dia e os recordes.
import { sceneSvg } from './treinitto.js';

const W = 1080, H = 1350, INK = '#1E1B18', FUNDO = '#A9DCF5';

// Diminui a letra até caber; se não couber nem na menor, corta com reticências.
function cabe(c, texto, fonte, tam, menor, largura) {
  do { c.font = fonte.replace('%', tam); tam -= 2; } while (c.measureText(texto).width > largura && tam >= menor);
  if (c.measureText(texto).width <= largura) return texto;
  while (texto.length > 1 && c.measureText(`${texto}…`).width > largura) texto = texto.slice(0, -1).trimEnd();
  return `${texto}…`;
}

export async function cartao({ avatar, title, date, minutes, sets, streak, records = [] }) {
  const DISPLAY = "800 %px 'Baloo 2', sans-serif", TEXTO = "800 %px Nunito, sans-serif", NUM = "700 %px 'Barlow Condensed', sans-serif";
  await Promise.all([DISPLAY, TEXTO, NUM].map((f) => document.fonts.load(f.replace('%', 40)))).catch(() => {});
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = canvas.getContext('2d');
  c.fillStyle = FUNDO; c.fillRect(0, 0, W, H);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillText(cabe(c, title, DISPLAY, 84, 48, W - 120), W / 2, 128);
  const dia = new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  c.font = TEXTO.replace('%', 38); c.fillText(dia[0].toUpperCase() + dia.slice(1), W / 2, 188);

  // Com recordes, o desenho diminui para dar lugar a eles.
  const linhas = records.slice(0, 2), sobra = records.length - linhas.length;
  const painel = 250 + (linhas.length ? 34 + linhas.length * 62 + (sobra ? 46 : 0) : 0), topo = H - 60 - painel;
  const h = topo - 218, w = h * 260 / 286;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sceneSvg('selfie', avatar).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('width="260" height="286"', `width="${Math.round(w)}" height="${Math.round(h)}"`))}`;
  await img.decode();
  c.drawImage(img, (W - w) / 2, 210, w, h);

  c.fillStyle = '#fff'; c.beginPath();
  if (c.roundRect) c.roundRect(60, topo, W - 120, painel, 48); else c.rect(60, topo, W - 120, painel);
  c.fill();
  const nums = [minutes && [minutes, minutes === 1 ? 'minuto' : 'minutos'], [sets, sets === 1 ? 'série' : 'séries'], streak && [streak, streak === 1 ? 'dia seguido' : 'dias seguidos']].filter(Boolean);
  nums.forEach(([v, nome], i) => {
    const x = 60 + (W - 120) * (i + .5) / nums.length;
    c.fillStyle = INK; c.font = NUM.replace('%', 150); c.fillText(v, x, topo + 156);
    c.font = TEXTO.replace('%', 36); c.fillText(nome, x, topo + 210);
  });
  linhas.forEach((r, i) => {
    const y = topo + 298 + i * 62;
    c.textAlign = 'right'; c.fillStyle = '#157A41'; c.font = TEXTO.replace('%', 40); c.fillText(r.load, W - 110, y);
    const livre = W - 220 - c.measureText(r.load).width - 40;
    c.textAlign = 'left'; c.fillStyle = INK; c.fillText(cabe(c, `Recorde: ${r.name}`, TEXTO, 40, 30, livre), 110, y);
  });
  if (sobra) { c.textAlign = 'left'; c.fillStyle = INK; c.font = TEXTO.replace('%', 34); c.fillText(`e mais ${sobra} ${sobra === 1 ? 'recorde' : 'recordes'}`, 110, topo + 298 + linhas.length * 62 - 8); }
  return new Promise((ok, erro) => canvas.toBlob((b) => (b ? ok(b) : erro(new Error('cartão vazio'))), 'image/png'));
}
