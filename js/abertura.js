// Abertura: o Treinitto (com a roupa da pessoa) pula enquanto o app carrega.
// Na primeira vez do dia, espera o pulo inteiro (um toque pula). Nas outras, sai assim que o app carrega.
import { aberturaSvg, animate, duration } from './treinitto.js';

const el = document.getElementById('abertura');
let avatar;
try { avatar = JSON.parse(localStorage.getItem('treinitto:profile'))?.avatar; } catch { /* sem perfil: visual padrão */ }
el.firstElementChild.innerHTML = aberturaSvg(avatar || {});
animate();

const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
let primeira = true;
try { const hoje = new Date().toLocaleDateString('sv-SE'); primeira = localStorage.getItem('treinitto:abertura') !== hoje; localStorage.setItem('treinitto:abertura', hoje); } catch { /* modo privado */ }
const espera = new Promise((ok) => { setTimeout(ok, parado || !primeira ? 0 : duration('abre')); el.addEventListener('click', ok, { once: true }); });
const pronto = new Promise((ok) => { if (window.appPronto) ok(); else window.addEventListener('treinitto-pronto', ok, { once: true }); });
Promise.all([espera, pronto]).then(() => {
  el.classList.add('abertura--fim');
  setTimeout(() => { el.remove(); window.dispatchEvent(new Event('treinitto-abriu')); }, 220);
});
