// Imagem do treino para guardar ou enviar. Post: 1080 x 1350. Story: 1080 x 1920.
// Estilos: 'baixo', 'lado' e 'ele' vão por cima da foto da pessoa; 'so' é só o Treinitto, sem foto.
import { sceneSvg } from './treinitto.js';

const W = 1080, INK = '#1E1B18', FUNDO = '#A9DCF5';
const DISPLAY = "800 %px 'Baloo 2', sans-serif", TEXTO = "800 %px Nunito, sans-serif", NUM = "700 %px 'Barlow Condensed', sans-serif";
export const ESTILOS = [['baixo', 'Embaixo'], ['lado', 'Ao lado'], ['ele', 'Com ele'], ['so', 'Só ele']];
export const ALTURA = { post: 1350, story: 1920 };

const fonte = (c, f, tam) => { c.font = f.replace('%', tam); };
// Diminui a letra até caber; se não couber nem na menor, corta com reticências.
function cabe(c, texto, f, tam, menor, largura) {
  do { fonte(c, f, tam); tam -= 2; } while (c.measureText(texto).width > largura && tam >= menor);
  if (c.measureText(texto).width <= largura) return texto;
  while (texto.length > 1 && c.measureText(`${texto}…`).width > largura) texto = texto.slice(0, -1).trimEnd();
  return `${texto}…`;
}
async function selfie(avatar) {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sceneSvg('selfie', avatar).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('width="260" height="286"', 'width="780" height="858"'))}`;
  await img.decode();
  return img;
}
const numeros = ({ minutes, sets, streak }) => [minutes && [minutes, minutes === 1 ? 'minuto' : 'minutos'], [sets, sets === 1 ? 'série' : 'séries'], streak && [streak, streak === 1 ? 'dia seguido' : 'dias seguidos']].filter(Boolean);
const diaDe = (date) => { const d = new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return d[0].toUpperCase() + d.slice(1); };

// Devolve o canvas. `escala` menor que 1 faz a miniatura dos estilos.
export async function arte(dados, { estilo = 'so', formato = 'post', foto = null, escala = 1 } = {}) {
  await Promise.all([DISPLAY, TEXTO, NUM].map((f) => document.fonts.load(f.replace('%', 40)))).catch(() => {});
  const H = ALTURA[formato];
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(W * escala), height: Math.round(H * escala) }), c = canvas.getContext('2d');
  c.scale(escala, escala);
  c.textBaseline = 'alphabetic';
  if (estilo === 'so' || !foto) await soEle(c, H, dados); else await comFoto(c, H, dados, estilo, foto);
  return canvas;
}
export const blobDe = (canvas) => new Promise((ok, erro) => canvas.toBlob((b) => (b ? ok(b) : erro(new Error('imagem vazia'))), 'image/jpeg', .92));

async function soEle(c, H, { avatar, title, date, records = [], ...resto }) {
  c.fillStyle = FUNDO; c.fillRect(0, 0, W, H);
  c.save(); c.translate(0, (H - 1350) / 2);   // no story, sobra em cima e embaixo para os botões do Instagram
  c.fillStyle = INK; c.textAlign = 'center';
  c.fillText(cabe(c, title, DISPLAY, 84, 48, W - 120), W / 2, 128);
  fonte(c, TEXTO, 38); c.fillText(diaDe(date), W / 2, 188);
  // Com recordes, o desenho diminui para dar lugar a eles.
  const linhas = records.slice(0, 2), sobra = records.length - linhas.length;
  const painel = 250 + (linhas.length ? 34 + linhas.length * 62 + (sobra ? 46 : 0) : 0), topo = 1290 - painel;
  const h = topo - 218, w = h * 260 / 286;
  c.drawImage(await selfie(avatar), (W - w) / 2, 210, w, h);
  c.fillStyle = '#fff'; c.beginPath();
  if (c.roundRect) c.roundRect(60, topo, W - 120, painel, 48); else c.rect(60, topo, W - 120, painel);
  c.fill();
  c.fillStyle = INK;
  const nums = numeros(resto);
  nums.forEach(([v, nome], i) => {
    const x = 60 + (W - 120) * (i + .5) / nums.length;
    fonte(c, NUM, 150); c.fillText(v, x, topo + 156);
    fonte(c, TEXTO, 36); c.fillText(nome, x, topo + 210);
  });
  linhas.forEach((r, i) => {
    const y = topo + 298 + i * 62;
    c.textAlign = 'right'; c.fillStyle = '#157A41'; fonte(c, TEXTO, 40); c.fillText(r.load, W - 110, y);
    const livre = W - 220 - c.measureText(r.load).width - 40;
    c.textAlign = 'left'; c.fillStyle = INK; c.fillText(cabe(c, `Recorde: ${r.name}`, TEXTO, 40, 30, livre), 110, y);
  });
  if (sobra) { c.textAlign = 'left'; fonte(c, TEXTO, 34); c.fillText(`e mais ${sobra} ${sobra === 1 ? 'recorde' : 'recordes'}`, 110, topo + 290 + linhas.length * 62); }
  c.restore();
}

function poeFoto(c, H, img) {
  const iw = img.naturalWidth, ih = img.naturalHeight, cobre = Math.max(W / iw, H / ih), inteira = Math.min(W / iw, H / ih);
  const desenha = (o, w, h, k) => c.drawImage(o, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
  if (inteira / cobre >= .5) { desenha(img, iw, ih, cobre); return; }
  // Foto deitada em imagem em pé: cortar perderia mais da metade. Fica inteira, com ela mesma borrada no fundo.
  const p = Object.assign(document.createElement('canvas'), { width: Math.max(2, Math.round(iw * cobre / 60)), height: Math.max(2, Math.round(ih * cobre / 60)) });
  p.getContext('2d').drawImage(img, 0, 0, p.width, p.height);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  desenha(p, p.width, p.height, 60 * 1.04);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, W, H);
  desenha(img, iw, ih, inteira);
}
async function comFoto(c, H, { avatar, title, date, records = [], ...resto }, estilo, img) {
  poeFoto(c, H, img);
  const sombra = (x0, y0, x1, y1, forte) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${forte})`); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const nums = numeros(resto), dia = diaDe(date), margem = H > 1350 ? 280 : 70, pe = H - margem;
  const recorde = records.length ? `Recorde: ${records[0].name}, ${records[0].load}${records.length > 1 ? ` e mais ${records.length - 1}` : ''}` : '';
  if (estilo === 'lado') {
    sombra(W * .78, 0, 0, 0, .75); if (recorde) sombra(0, pe - 260, 0, H, .6);
    c.fillStyle = '#fff';
    c.fillText(cabe(c, title, DISPLAY, 62, 40, W - 140), 70, margem + 60); fonte(c, TEXTO, 34); c.fillText(dia, 70, margem + 112);
    const base = pe - (recorde ? 74 : 0);
    nums.forEach(([v, n], i) => { const y = base - (nums.length - 1 - i) * 236; fonte(c, NUM, 190); c.fillText(v, 66, y - 48); fonte(c, TEXTO, 38); c.fillText(n, 70, y); });
    if (recorde) { c.fillStyle = '#FFD24A'; c.fillText(cabe(c, recorde, TEXTO, 36, 26, W - 140), 70, pe); }
    return;
  }
  const comEle = estilo === 'ele', larg = comEle ? W - 400 : W, livre = larg - (comEle ? 80 : 140), base = pe - (recorde ? 62 : 0);
  sombra(0, H * .4, 0, pe - 60, .86);
  c.fillStyle = '#fff';
  c.fillText(cabe(c, title, DISPLAY, 66, 40, livre), 70, base - 262); fonte(c, TEXTO, 34); c.fillText(dia, 70, base - 212);
  const passo = (larg - 70) / nums.length;
  nums.forEach(([v, n], i) => { const x = 70 + passo * i; fonte(c, NUM, comEle ? 124 : 150); c.fillText(v, x, base - 48); fonte(c, TEXTO, comEle ? 30 : 36); c.fillText(comEle ? n.replace(/ seguidos?$/, '') : n, x, base); });
  if (recorde) { c.fillStyle = '#FFD24A'; c.fillText(cabe(c, recorde, TEXTO, 36, 26, livre), 70, pe); }
  if (comEle) c.drawImage(await selfie(avatar), W - 440, pe - 450, 440, 484);
}
