// Perguntas e avisos com a cara do app, no lugar das janelas do celular (confirm, alert e prompt).
// Ficam fora do #app: a tela pode redesenhar por baixo sem perder a pergunta.
let fecha = null;

function abre({ titulo, texto = '', sim = 'Entendi', nao = 'Cancelar', perigo = false, campo = null }) {
  fecha?.(null);
  return new Promise((resolve) => {
    const antes = document.activeElement;
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.setAttribute('aria-labelledby', 'dlg-title');
    d.innerHTML = `<div class="sheet-backdrop" data-dlg="nao"></div>
      <form method="dialog" class="sheet sheet--ask" tabindex="-1" autofocus>
        <h2 class="display sheet__title" id="dlg-title"></h2>
        <p class="muted"></p>
        <button type="submit" class="btn btn--primary ${perigo ? 'btn--perigo' : ''}" data-dlg="sim"></button>
        ${nao ? '<button type="button" class="btn btn--ghost" data-dlg="nao"></button>' : ''}
      </form>`;
    d.querySelector('h2').textContent = titulo;
    const p = d.querySelector('p');
    if (texto) p.textContent = texto; else p.remove();
    d.querySelector('.btn--primary').textContent = sim;
    if (nao) d.querySelector('.btn--ghost').textContent = nao;
    let input = null;
    if (campo) {
      input = Object.assign(document.createElement('input'), { type: campo.tipo, value: campo.valor, required: true, className: 'dlg__campo' });
      input.setAttribute('aria-labelledby', 'dlg-title');
      d.querySelector('.btn--primary').before(input);
    }
    // null = a pessoa saiu da tela (botão voltar); false = respondeu não.
    const fim = (v) => {
      if (fecha !== fim) return;
      fecha = null;
      window.removeEventListener('hashchange', saiu);
      d.close(); d.remove();
      if (antes?.isConnected) antes.focus({ preventScroll: true });
      resolve(v);
    };
    const saiu = () => fim(null);
    fecha = fim;
    d.addEventListener('submit', (e) => { e.preventDefault(); fim(input ? input.value : true); });
    d.addEventListener('click', (e) => { if (e.target.dataset.dlg === 'nao') fim(false); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); fim(false); });
    d.addEventListener('keydown', (e) => e.stopPropagation());   // Esc e Tab aqui não mexem na tela de trás
    window.addEventListener('hashchange', saiu);
    document.body.append(d);
    d.showModal();
    d.querySelector('form').focus({ preventScroll: true });
  });
}

export const confirma = (titulo, texto, sim, extra = {}) => abre({ titulo, texto, sim, ...extra });
export const avisa = (titulo, texto = '') => abre({ titulo, texto, nao: '' });
export const pergunta = (titulo, sim, campo) => abre({ titulo, sim, campo });
