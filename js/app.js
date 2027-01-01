// ==========================================================
// Treinitto — app de página única (rotas por hash).
//   #/boas-vindas  #/objetivo  #/trilha  #/treino/<lição>  #/concluido  #/liga
// ==========================================================

import { MUSCLE_ICONS } from './muscle-icons.js';
import { LINE_ICONS } from './line-icons.js';
import { unitAt, lessonById, splitAt, orderAt, orderedSeq, splitForDays, SPLITS, exercises, workouts, levels, goals, rules, alternatives, prescribe, GOAL_RX } from './content.js';
import { registerFichas, applyEdits, isEdited, editRemove, editSwap, editAdd, editName, resetEdit, createFicha, touch, newId,
  liveFichas, activeFicha, liveTrainings, usableTrainings, splitOfFicha, workoutKey, buildTrainings, BUILD } from './fichas.js';
import { levelInfo, stagePreset, STAGES, WEEKDAYS, defaultDays, missedDays, AVATAR_CATS, AVATAR_ITEMS, DEFAULT_AVATAR, itemOf, arruma, isFree } from './game.js';
import { achievementGroups, achievements, BADGE_ART, METALS } from './conquistas.js';
import { arte, blobDe, ESTILOS, ALTURA } from './cartao.js';
import * as fotos from './fotos.js';
import { avatarSvg, sceneSvg, reactionSvg, reacao, duration, animate, phaseColor } from './treinitto.js';
import * as data from './data.js';
import { EQUIPAMENTOS, equipamentosDe, passosDe } from './comofazer.js';
import { confirma, avisa, pergunta } from './dialogo.js';
import { verEmblema } from './emblema3d.js';
import { guardaEmblemas } from './baixa-emblemas.js';

const $app = document.getElementById('app');

let profile = null;
let draft = { goal: 'massa', trainingDays: [1, 2, 4, 5] };   // escolhas do onboarding
let session = null;                         // treino em andamento
let lastResult = null;                      // dados da tela de conclusão
let share = null;                           // Compartilhar treino aberto: { key, dados, foto, formato, estilo, file, url }
let league = null;
let restInterval = null;
let picker = null;                          // lição com a escolha de nível aberta
let history = null;                         // treinos já feitos (tela Treinos)
let audioCtx = null;                        // som do fim do descanso

// ---------- Utilidades ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = (n) => Number(n).toLocaleString('pt-BR');
// Campo para digitar a carga (pesos quebrados): aceita vírgula ou ponto.
const typedNum = (n) => Number(n).toLocaleString('pt-BR', { useGrouping: false });
const kgInput = (kind, value) => `<input class="kg-input" data-kg="${kind}" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" maxlength="6" value="${typedNum(value)}" aria-label="Carga em kg, toque para digitar">`;
const fmtLoad = (kg, ex) => (kg ? `${fmtNum(kg)} kg${ex?.perSide ? ' cada' : ''}${ex?.assisted ? ' de ajuda' : ''}` : ex?.assisted ? 'Sem ajuda' : 'Peso do corpo');
// Aparelho assistido (graviton): o peso ajuda, então evoluir é diminuir. "gain" > 0 = ficou mais forte.
const gain = (from, to, ex) => (ex?.assisted ? from - to : to - from);
const fmtReps = (n, ex) => (ex?.unit === 's' ? `${n} s` : ex?.unit === 'min' ? `${n} min` : `${n}`);
// Alvo do exercício: faixa "8–12", tempo "30–45 s" ou "15 min".
const fmtTarget = (item, ex) => {
  const r = item.perSet ? item.perSet.join('/') : item.repMin === item.repMax ? `${item.repMin}` : `${item.repMin}–${item.repMax}`;
  return ex?.unit === 's' ? `${r} s` : ex?.unit === 'min' ? `${r} min` : r;
};
// Sessões salvas antes da faixa de repetições tinham só "reps".
const normItem = (it) => (it.repMin === undefined ? { ...it, repMin: it.reps, repMax: it.reps, rest: it.rest ?? 90 } : it);
const fmtDate = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}`; };
const weekday = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
// "30 kg × 10 · 10 · 9" (mesma carga) ou "30×10 · 32,5×8" (cargas diferentes)
function fmtSets(sets, ex) {
  if (!sets?.length) return '';
  if (ex?.unit === 'min') return sets.map((x) => fmtReps(x.reps, ex)).join(' · ');
  const same = sets.every((x) => x.load === sets[0].load);
  if (same) return `${fmtLoad(sets[0].load, ex)} × ${sets.map((x) => fmtReps(x.reps, ex)).join(' · ')}`;
  return sets.map((x) => `${fmtNum(x.load)}×${fmtReps(x.reps, ex)}`).join(' · ');
}
// Só as séries da última vez, sem data: "30 kg × 10 · 10 · 9".
const lastSets = (exId) => {
  const last = profile.lastSets?.[exId];
  return last ? fmtSets(last.sets, exercises[exId]) : '';
};
// Exercício com carga que a pessoa nunca fez nem informou: pergunta "com quanto você faz?".
const isNewLoad = (exId) => exercises[exId].increment > 0 && profile.loads[exId] === undefined
  && !profile.lastSets?.[exId];
// Carga sugerida na primeira vez: parte da carga padrão (pessoa de 75 kg que já treina) e ajusta pelo peso e pela experiência.
const NIVEIS = [['novo', 'Estou começando', 'Menos de 3 meses', 0.8], ['meio', 'Já treino', 'De 3 meses a 1 ano', 1], ['muito', 'Treino faz tempo', 'Mais de 1 ano', 1.3]];
const temMedida = () => Boolean(lastWeight() && NIVEIS.some(([id]) => id === profile.nivelTreino));
function cargaInicial(exId) {
  const { startLoad, increment, custom } = exercises[exId];
  if (!increment || custom || !temMedida() || !isNewLoad(exId)) return startLoad;
  const kg = Math.min(110, Math.max(45, lastWeight().kg));
  const alvo = startLoad * (kg / 75) ** 0.67 * NIVEIS.find(([id]) => id === profile.nivelTreino)[3];
  let carga = startLoad + Math.round((alvo - startLoad) / increment) * increment;
  while (carga <= 0) carga += increment;
  return carga;
}
// O que procurar na academia e os passos. Exercício criado pela pessoa só tem a dica, se houver.
function comoFazer(id) {
  const passos = passosDe(id), maq = equipamentosDe(id), { tip } = exercises[id];
  if (!passos) return tip ? `<div class="mascot-row tip-row">${mascot(72)}<p class="bubble tip">${esc(tip)}</p></div>` : '';
  return `${maq.length ? `<ul class="maq" aria-label="Equipamento">${maq.map((m) => `<li><img src="assets/maq/${m}.webp" alt="" width="112" height="112"><span><b>${EQUIPAMENTOS[m][0]}</b><small>${EQUIPAMENTOS[m][1]}</small></span></li>`).join('')}</ul>` : ''}
    <ol class="passos">${passos.map((p) => `<li>${p}</li>`).join('')}</ol>`;
}
const comoRow = (id, i) => (comoFazer(id) ? `<button type="button" class="ex-fold ex-fold--abre" data-action="open-como" data-i="${i}" aria-haspopup="dialog">${icon.bulb(18)}<span>Como fazer</span>${icon.back(18)}</button>` : '');
const comoSheet = (id) => sheetFrame('close-como', 'como-title', esc(exercises[id].name), '', comoFazer(id), 'sheet--como');
const levelBars = (levelId, size = 14) => {
  const n = levels.findIndex((l) => l.id === levelId) + 1;
  return `<span class="bars" style="--h:${size}px" aria-hidden="true">${[1, 2, 3].map((b) => `<i class="${b <= n ? 'on' : ''}"></i>`).join('')}</span>`;
};
const lastTime = (exId) => {
  const last = profile.lastSets?.[exId];
  return last ? `${fmtDate(last.date)}: ${fmtSets(last.sets, exercises[exId])}` : '';
};
const today = () => new Date().toLocaleDateString('sv-SE');           // AAAA-MM-DD local
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const weekStart = () => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));                    // segunda-feira
  return d.toLocaleDateString('sv-SE');
};
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const go = (route) => { location.hash = `#/${route}`; };
// Com a nuvem ligada, o app só abre depois do login.
const needsLogin = () => data.authEnabled() && !data.cloudUser() && !data.authPending();

// ---------- Ícones (SVG inline, sem dependências) ----------

const svg = (body, size = 24, extra = '') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;

// Ícones de músculo do caminho (game-icons.net, CC BY 3.0): silhuetas brancas sobre a bolinha verde.
const muscle = (kind, size = 40) => LINE_ICONS[kind]
  ? `<svg class="mico mico--line" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[kind]}</svg>`
  : `<svg class="mico" width="${size}" height="${size}" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">${MUSCLE_ICONS[kind] || MUSCLE_ICONS.body}</svg>`;

// Estrelas estilo Duolingo: 0,5 a 3 (meias estrelas), a partir de quantas séries do treino foram feitas.
const STAR_PATH = 'M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z';
function ratingFor(done, total) {
  const r = total ? done / total : 0;
  return r >= 1 ? 3 : r >= 0.83 ? 2.5 : r >= 0.66 ? 2 : r >= 0.5 ? 1.5 : r >= 0.33 ? 1 : 0.5;
}
function starsHtml(n, size = 20, cls = '') {
  return `<span class="stars ${cls}" role="img" aria-label="${n} de 3 estrelas">${[0, 1, 2].map((i) => {
    const fill = Math.max(0, Math.min(1, n - i));
    return `<svg class="stars__s" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="sc${i}-${String(n).replace('.', '_')}-${size}"><rect width="${24 * fill}" height="24"/></clipPath></defs><path d="${STAR_PATH}" class="stars__bg"/>${fill > 0 ? `<path d="${STAR_PATH}" class="stars__fg" clip-path="url(#sc${i}-${String(n).replace('.', '_')}-${size})"/>` : ''}</svg>`;
  }).join('')}</span>`;
}

const icon = {
  back: (s) => svg('<path d="M15 18l-6-6 6-6"/>', s),
  up: (s) => svg('<path d="M6 15l6-6 6 6"/>', s),
  down: (s) => svg('<path d="M6 9l6 6 6-6"/>', s),
  close: (s) => svg('<path d="M6 6l12 12M18 6L6 18"/>', s),
  playLine: (s) => svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', s, 'stroke-width="2"'),
  pause: (s) => svg('<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>', s, 'stroke-width="1.5"'),
  undo: (s) => svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', s),
  arrow: (s) => svg('<path d="M5 12h14M13 6l6 6-6 6"/>', s),
  flag: (s) => svg('<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', s),
  repeat: (s) => svg('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>', s),
  weight: (s) => svg('<path d="M7 8h10l2 12H5z"/><circle cx="12" cy="5" r="2"/>', s),
  timer: (s) => svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', s),
  layers: (s) => svg('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', s),
  target: (s) => svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>', s),
  swap: (s) => svg('<path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/>', s),
  sun: (s) => svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v1M12 20v1M3 12h1M20 12h1M5.6 5.6l.7.7M17.7 17.7l.7.7M5.6 18.4l.7-.7M17.7 6.3l.7-.7"/>', s),
  moon: (s) => svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', s),
  flame2: (s) => svg('<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-4 3-5 0 2 1 3 2 3 0-3-1-5 0-8z"/>', s),
  history: (s) => svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>', s),
  minus: (s) => svg('<path d="M5 12h14"/>', s),
  plus: (s) => svg('<path d="M12 5v14M5 12h14"/>', s),
  calendar: (s) => svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', s),
  trend: (s) => svg('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>', s),
  external: (s) => svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', s),
  image: (s) => svg('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 3-3 4 4M15.5 9h.01"/>', s),
  camera: (s) => svg('<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>', s),
  download: (s) => svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', s),
  upload: (s) => svg('<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>', s),
  list: (s) => svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', s),
  check: (s = 16) => svg('<path d="M5 12l5 5 9-10"/>', s, 'stroke-width="4"'),
  bike: (s) => svg('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M12 17.5V14l-3-3 4-3 2 3h3"/><circle cx="15" cy="5" r="1"/>', s, 'style="stroke-width:2"'),
  bulb: (s) => svg('<path d="M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.5-2.5A6 6 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>', s),
  palette: (s) => svg('<path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-1.2-1-1.4-1-2.4 0-.8.7-1.4 1.6-1.4H16a5 5 0 0 0 5-5c0-4.2-4-7.6-9-7.6z"/><path d="M7.5 11h.01M10 7.5h.01M15 7.5h.01"/>', s),
  settings: (s) => svg('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>', s),
  save: (s) => svg('<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8M7 21v-7h10v7"/>', s),
  medal: (s) => svg('<circle cx="12" cy="15" r="6"/><path d="M9 10L6 3h4l2 4 2-4h4l-3 7"/>', s),
  coin: (s) => svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v8"/>', s, 'style="color:var(--gold-text)"'),
  bolt2: (s) => svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', s),
  crown: (s) => svg('<path d="M3 7l4 4 5-7 5 7 4-4-2 12H5z"/>', s),
  smile: (s) => svg('<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>', s),
  eye: (s) => svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', s),
  mustache: (s) => svg('<path d="M12 11c-2-3-5-2-6 0s-2 3-4 2c1 4 8 4 10 0 2 4 9 4 10 0-2 1-3 0-4-2s-4-3-6 0z"/>', s),
  cap: (s) => svg('<path d="M4 17v-3a8 8 0 0 1 16 0v3M4 17h18M12 6V4"/>', s),
  bow: (s) => svg('<path d="M12 12L4 7v10zM12 12l8-5v10z"/><circle cx="12" cy="12" r="2"/>', s),
  shirt: (s) => svg('<path d="M8 3L3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>', s),
  dumbbell: (s) => svg('<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"/>', s),
  lock: (s) => svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', s),
  chest: (s) => svg('<path d="M3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v9H3z"/><path d="M3 12h18M10 12v3h4v-3"/>', s),
  trophy: (s) => svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>', s),
  book: (s) => svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>', s),
  home: (s) => svg('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', s),
  shield: (s) => svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', s),
  user: (s) => svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', s),
  clock: (s) => svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', s),
  flame: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#E8731A"/><path d="M12 14c1 1 3 2 3 4a3 3 0 0 1-6 0c0-1 1-2 1-3 1 1 2 0 2-1z" fill="#F2A900"/></svg>`,
  freeze: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#3A8FD9" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>`,
  bolt: (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#F2A900"/></svg>`,
  play: (s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#fff"/></svg>`
};

// O Treinitto evolui com o nível (faixa, medalha, roupa dourada, coroa).
const stageNow = () => (profile ? levelInfo(profile.xp).stage : 1);
// O Treinitto de cada pessoa: o avatar personalizado (ou o da fase, se ainda não personalizou).
const myAvatar = () => (profile?.avatar ? profile.avatar : stagePreset(stageNow()));
const mascot = (w, av = myAvatar(), opts) => avatarSvg(av, w, opts);
let shop = { cat: 'plates', preview: null };   // loja: categoria aberta e item sendo provado
const trainingDays = () => (profile.trainingDays?.length ? profile.trainingDays : defaultDays(profile.daysPerWeek || 4));

const bottomNav = (active) => {
  const item = (route, label, ic) =>
    `<a href="#/${route}" ${active === route ? 'aria-current="page"' : ''}>${ic(24)}${label}</a>`;
  return `${active === 'trilha' && profile.homeView !== 'trail' ? '' : resumeBar()}<nav class="bottom-nav" aria-label="Navegação principal">
    ${item('trilha', 'Trilha', icon.home)}
    ${item('treinos', 'Treinos', icon.dumbbell)}
    ${item('liga', 'Liga', icon.shield)}
    ${item('perfil', 'Perfil', icon.user)}
  </nav>`;
};

const myAvatarBase = () => arruma({ ...DEFAULT_AVATAR, ...(profile.avatar || stagePreset(levelInfo(profile.xp).stage)) });
// Itens que mudam entre uma fase e outra (para vestir o novo ao evoluir).
function stageDiff(from, to) {
  const a = stagePreset(from), b = stagePreset(to), out = {};
  Object.keys(b).forEach((k) => { if (a[k] !== b[k]) out[k] = b[k]; });
  return out;
}

// Barra "treino em andamento" acima da navegação: volta para o treino de onde parou.
function resumeBar() {
  if (!session || !session.started) return '';
  const done = session.status.filter((x) => x === 'done').length;
  const total = session.status.filter((x) => x !== 'skipped').length;
  const resting = session.restLeft > 0 ? ` · descanso <span id="rest-time-bar">${fmtTime(session.restLeft)}</span>` : '';
  const day = session.staleDate || new Date(session.startedAt || Date.now()).toLocaleDateString('sv-SE');
  const ago = daysBetween(day, today());
  const since = ago <= 0 ? 'Hoje' : ago === 1 ? 'Ontem' : fmtDate(day);
  const href = `#/treino/${session.lesson.id}/${session.level.id}`;
  // Texto → mostra o treino na trilha. Continuar → volta para o treino.
  return `<div class="resume-bar">
    <button type="button" class="resume-bar__text" data-action="show-in-trail"><b>${esc(lessonTitle(session.lesson))}</b><small>${since} · ${done} de ${total} feitos${resting}</small></button>
    <a class="resume-bar__go" href="${href}">Continuar</a>
  </div>`;
}

// ---------- Regras de progresso ----------

// Unidade n com a divisão que vale para ela (muda se a pessoa trocar os dias de treino).
const unitN = (n) => unitAt(n, splitAt(profile, n), orderAt(profile, n, splitAt(profile, n)));
// "x-TREINO" = treino avulso ("Treinar hoje"): conta no histórico, mas não anda a trilha.
function findLesson(id) {
  if (id?.startsWith('x-')) return workouts[id.slice(2)] ? { id, workout: id.slice(2), unit: currentUnitN(), free: true } : null;
  const found = lessonById(id, (n) => splitAt(profile, n), (n, sp) => orderAt(profile, n, sp));
  if (found) return found;
  // Treino tirado da ficha, mas ainda em andamento.
  const m = /^u(\d+)-(.+)$/.exec(id || '');
  return m && workouts[`F-${m[2]}`] ? { id, workout: `F-${m[2]}`, unit: Number(m[1]) } : null;
}

// Divisão pelos dias: 2 → corpo todo A/B · 3 → A/B/C · 4 → superior/inferior · 5–6 → ABCD.
// Ao mudar os dias, a divisão nova começa na unidade atual; as unidades já concluídas ficam como estão.
const builtInSplit = (plan) => (plan === 'evo' ? 'evo' : splitForDays(trainingDays().length));
const desiredSplit = () => (activeFicha(profile) && usableTrainings(activeFicha(profile)).length ? splitOfFicha(profile.ficha) : builtInSplit(profile.plan));
function ensureSplit() {
  const desired = desiredSplit();
  if (!profile.splits?.length) {
    const hadAbcd = (profile.completedLessons || []).some((id) => /^u\d+-[a-d]$/.test(id));
    profile.splits = [{ from: 1, split: hadAbcd ? 'abcd' : desired }];
  }
  const last = profile.splits[profile.splits.length - 1];
  if (last.split === desired) return false;
  // A divisão nova vale já na unidade atual (o histórico, XP e cargas continuam guardados).
  const from = currentUnitN();
  if (last.from >= from) last.split = desired; else profile.splits.push({ from, split: desired });
  return true;
}

// Unidade atual = a primeira que ainda tem treino por fazer (a trilha é infinita).
const passedSet = () => new Set([...(profile.completedLessons || []), ...(profile.skippedLessons || [])]);
const currentUnitN = () => {
  const done = passedSet();
  // Semanas antes da última mudança de ficha já passaram: mudar os treinos não faz a trilha voltar.
  let n = profile.splits?.at(-1)?.from || 1;
  while (n < 100000 && unitN(n).lessons.every((l) => done.has(l.id))) n += 1;
  return n;
};
// Treinos pulados de uma semana passada (antes da última mudança de ficha a trilha não volta).
const puladosDe = (n) => {
  if (n >= currentUnitN() || n < (profile.splits?.at(-1)?.from || 1)) return [];
  const done = new Set(profile.completedLessons), skip = new Set(profile.skippedLessons || []);
  return unitN(n).lessons.map((l) => l.id).filter((id) => skip.has(id) && !done.has(id));
};
const currentLesson = () => unitN(currentUnitN()).lessons.find((l) => !passedSet().has(l.id));

let streakOnOpen = null;     // sequência como estava guardada, antes de contar as faltas

function refreshWeekAndStreak() {
  // Zera o XP semanal na virada da semana (segunda-feira).
  const ws = weekStart();
  if (profile.weekStart !== ws) {
    // Semana nova: zera o XP semanal e devolve 1 congelamento (máximo 2).
    if (profile.weekStart) profile.freezes = Math.min(2, (profile.freezes ?? 0) + 1);
    profile.weekStart = ws;
    profile.weeklyXp = 0;
  }
  if (!profile.trainingDays?.length) profile.trainingDays = defaultDays(profile.daysPerWeek || 4);

  // Sequência = treinos sem faltar em dia marcado. Folga não quebra.
  // Cada dia marcado perdido gasta 1 congelamento; sem congelamento, a sequência zera.
  if (profile.lastWorkoutDate) {
    const missed = missedDays(profile.lastWorkoutDate, today(), trainingDays());
    if (missed > (profile.freezes ?? 0)) profile.streak = 0;
  }
}

function applyStreak(t = today()) {
  // Treino antigo salvo depois de um mais novo não mexe na sequência.
  if (profile.lastWorkoutDate && t < profile.lastWorkoutDate) return;
  if (!profile.lastWorkoutDate) { profile.streak = 1; }
  else if (profile.lastWorkoutDate !== t) {
    const missed = missedDays(profile.lastWorkoutDate, t, trainingDays());
    if (missed <= (profile.freezes ?? 0)) { profile.freezes -= missed; profile.streak += 1; }
    else profile.streak = 1;
  }
  profile.bestStreak = Math.max(profile.bestStreak || 0, profile.streak);
  profile.lastWorkoutDate = t;
}

// Progressão dupla: bateu todas as repetições em todas as séries → sobe a carga no próximo treino.
// A carga é guardada por exercício, então vale em qualquer nível e em qualquer dia em que ele aparecer.
function nextLoad(item, sets) {
  const ex = exercises[item.id];
  if (item.partial) return sets[0].load;   // trocado no meio: poucas séries para mexer na carga
  // Faixa de repetições: só sobe a carga quando TODAS as séries chegaram no topo da faixa.
  // Séries extras ("Adicionar série") não entram na conta: valem só as previstas.
  const planned = sets.slice(0, item.sets);
  const hitAll = planned.length === item.sets && planned.every((s, k) => s.done && s.reps >= (item.perSet?.[k] ?? item.repMax));
  const step = ex.assisted ? -ex.increment : ex.increment;
  if (hitAll) return Math.max(0, sets[0].load + step);
  // Falhou (ficou abaixo do mínimo da faixa) duas vezes seguidas com a mesma carga: desce um degrau.
  if (failedMin(item, sets) && (profile.misses?.[item.id] || 0) >= 1 && ex.increment) return ex.assisted ? sets[0].load + ex.increment : Math.max(ex.increment, sets[0].load - ex.increment);
  return sets[0].load;
}
const timed = (ex) => ex.unit === 's' || ex.unit === 'min';
function failedMin(item, sets) {
  if (timed(exercises[item.id])) return false;
  return sets.slice(0, item.sets).some((x) => x.done && x.reps < item.repMin);
}

// Semana leve (deload): a cada ~6 semanas, 1 semana com 85% das cargas para recuperar.
const DELOAD_EVERY = 6;
const isDeload = (unitN) => profile.deload?.unit === unitN;
const deloadSuggested = () => !profile.deload && currentUnitN() - (profile.lastDeloadUnit || 0) >= DELOAD_EVERY && profile.completedLessons.length >= DELOAD_EVERY * 3;
const deloadLoad = (load, ex) => ex.assisted ? Math.max(load + ex.increment, Math.round((load * 1.15) / ex.increment) * ex.increment) : ex.increment && !timed(ex) ? Math.max(ex.increment, Math.round((load * 0.85) / ex.increment) * ex.increment) : load;

const workoutOf = (lesson) => workouts[lesson.workout];
const trainingName = (key) => profile.edits?.[key]?.name || workouts[key].name;
const lessonTitle = (lesson) => trainingName(lesson.workout);
// "3 × 8-10"; cardio de uma vez só é apenas o tempo.
const fmtPlan = (item, ex) => (isCardio(item.id) && item.sets === 1 ? fmtTarget(item, ex) : `${item.sets} × ${fmtTarget(item, ex)}`);
const isCardio = (id) => exercises[id]?.kind === 'cardio';
// Duração estimada: cada série (execução + descanso do exercício) + minutos de cardio.
const planStats = (plan) => {
  const sets = plan.filter((i) => !isCardio(i.id)).reduce((n, i) => n + i.sets, 0);
  const secs = plan.reduce((t, i) => t + (isCardio(i.id) ? i.repMin * 60 : i.sets * (rules.secondsPerSet + (i.rest ?? 90))), 0);
  return { exercises: plan.length, sets, minutes: Math.max(10, Math.round(secs / 60 / 5) * 5) };
};
const planOf = (key, levelId) => applyEdits(prescribe(workouts[key][levelId], profile.goal || 'massa', levelId), profile.edits?.[key], profile.goal || 'massa', levelId);
const planFor = (lesson, levelId) => planOf(lesson.workout, levelId);

function newSession(lessonId, levelId) {
  const lesson = findLesson(lessonId);
  const level = levels.find((lv) => lv.id === levelId) || levels[1];
  if (!lesson) return null;
  const items = planFor(lesson, level.id).map(applyUnavailable);
  const deload = isDeload(lesson.unit);
  const allSets = items.map((it) => buildSets(it, deload));
  return {
    lesson,
    level,
    items,
    allSets,                                // séries de cada exercício (guardadas ao pular de um para outro)
    status: items.map(() => 'pending'),     // pending | done | skipped
    deload,
    started: false,
    view: 'list',                           // list (resumo) | exercise
    detailFor: null,                        // índice do exercício com os detalhes abertos
    swapFor: null,                          // índice do exercício com a troca aberta
    warmup: null,                           // { index, sets } séries de aquecimento do 1º exercício
    startedAt: null,
    exIndex: 0,
    xp: 0,
    restLeft: 0,
    sets: allSets[0]
  };
}

// Exercícios que ficaram de fora do último registro deste treino.
function missingFrom(lessonId) {
  const lesson = findLesson(lessonId);
  if (!lesson || !profile.completedLessons.includes(lessonId)) return null;
  const entry = data.readWorkouts().find((w) => w.lessonId === lessonId);
  if (!entry) return null;
  // Registros antigos não guardavam a lista: compara o plano do nível com o que foi feito.
  const done = new Set((entry.results || []).map((r) => r.exerciseId));
  const items = entry.missing || (entry.skipped ? planFor(lesson, entry.level).map(applyUnavailable) : []);
  const left = items.filter((it) => !done.has(it.id));
  return left.length ? { entry, items: left } : null;
}
const lastEntry = (lessonId) => (profile.completedLessons.includes(lessonId) ? data.readWorkouts().find((w) => w.lessonId === lessonId) : null);
// Treino feito reaberto (só com o que faltou): ao salvar, soma no registro que já existe.
function reopenSession(lessonId) {
  const entry = lastEntry(lessonId);
  if (!entry) return null;
  const base = newSession(lessonId, entry.level);
  const items = (missingFrom(lessonId)?.items || []).map((it) => ({ ...it }));
  const allSets = items.map((it) => buildSets(it, base.deload));
  return { ...base, items, allSets, sets: allSets[0], status: items.map(() => 'pending'), reopen: { at: entry.at } };
}

// Próximo exercício pendente depois de "from" (dá a volta na lista). -1 = nenhum.
function nextPending(from) {
  const n = session.items.length;
  for (let k = 1; k < n; k++) {
    const i = (from + k) % n;
    if (session.status[i] === 'pending' && !allSetsDone(i)) return i;
  }
  return -1;
}
const allSetsDone = (i) => session.allSets[i].every((x) => x.done);

const anySetDone = () => session.allSets.some((sets) => sets.some((st) => st.done));

// Aquecimento: 2 séries leves do primeiro exercício com carga (50% × 12 e 75% × 6).
function buildWarmup(i) {
  const item = session.items[i];
  const ex = exercises[item.id];
  const load = session.allSets[i][0].load;
  if (!ex.increment || !load || ex.assisted) return null;
  const round = (kg) => Math.max(ex.increment, Math.round(kg / ex.increment) * ex.increment);
  return { index: i, sets: [{ load: round(load * 0.5), reps: 12, done: false }, { load: round(load * 0.75), reps: 6, done: false }] };
}

// Carga ajustada antes da 1ª série: o aquecimento acompanha.
function refreshWarmup() {
  const w = session.warmup;
  if (!w || w.index !== session.exIndex || session.sets.some((x) => x.done) || w.sets.some((x) => x.done)) return;
  session.warmup = buildWarmup(w.index);
}

function goToExercise(i) {
  stopRest();
  if (!session.started) {
    session.startedAt = Date.now();
    session.warmup = session.reopen ? null : buildWarmup(i);   // já treinou: sem aquecimento
  }
  session.started = true;
  session.exIndex = i;
  session.comoFor = null;
  session.sets = session.allSets[i];
  session.view = 'exercise';
  render();
  window.scrollTo(0, 0);
}

function buildSets(item, dl = !!session?.deload) {
  const ex = exercises[item.id];
  const base = profile.loads[item.id] ?? cargaInicial(item.id);
  const load = dl ? deloadLoad(base, ex) : base;
  // Repetições iniciais: as da última vez (se a carga é a mesma), senão o começo da faixa.
  const last = profile.lastSets?.[item.id];
  const sameLoad = last?.sets?.[0]?.load === load && ex.unit !== 's' && ex.unit !== 'min';
  return Array.from({ length: item.sets }, (_, i) => ({
    load,
    reps: item.perSet ? item.perSet[i] ?? item.repMax : sameLoad && last.sets[i] ? Math.min(item.repMax, Math.max(item.repMin, last.sets[i].reps)) : item.repMin,
    done: false
  }));
}

// ---------- Telas ----------

// Anel de progresso do treino em andamento: um segmento por exercício, pintado conforme conclui.
function progressRing() {
  const n = session.items.length;
  const size = 132, c = size / 2, r = 58, gap = n > 1 ? Math.min(14, 120 / n) : 0;
  const seg = 360 / n;
  const pt = (deg) => { const a = (deg - 90) * Math.PI / 180; return `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`; };
  const arcs = session.status.map((st, i) => {
    const a0 = i * seg + gap / 2, a1 = (i + 1) * seg - gap / 2;
    const large = a1 - a0 > 180 ? 1 : 0;
    return `<path class="pring__seg pring__seg--${st}" d="M ${pt(a0)} A ${r} ${r} 0 ${large} 1 ${pt(a1)}"/>`;
  }).join('');
  const done = session.status.filter((x) => x === 'done').length;
  return `<svg class="pring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${done} de ${n} exercícios feitos">${arcs}</svg>`;
}

const views = {
  fichas: () => fichasView(),
  'boas-vindas': () => `
    <section class="screen">
      <div class="welcome__logo" aria-hidden="true">treinitto</div>
      <div class="welcome__hero">
        <p class="bubble">Ciao! Sono Treinitto. Bora transformar treino em hábito?</p>
        ${mascot(220, myAvatar(), { anim: 'acena' })}
        <div class="welcome__shadow"></div>
      </div>
      <div class="welcome__text">
        <h1 class="display">Treino é hábito.<br>Hábito é jogo.</h1>
        <p class="muted">Trilhas curtas de exercício, dias seguidos que viram sequência e uma liga semanal com a galera da sua academia.</p>
      </div>
      <div class="stack">
        <a class="btn btn--primary" href="#/objetivo">Começar</a>
        ${profile.goal ? '<a class="btn btn--secondary" href="#/trilha">Continuar minha trilha</a>' : ''}
      </div>
    </section>`,

  objetivo: () => `
    <section class="screen">
      <div class="topbar">
        <a class="icon-btn" href="#/boas-vindas" aria-label="Voltar">${icon.back(24)}</a>
      </div>
      <div class="mascot-row">
        ${mascot(120)}
        <div class="bubble"><h1 class="display" style="font-size:19px;font-weight:700">Qual é o seu objetivo, amico?</h1></div>
      </div>
      <div class="options" role="radiogroup" aria-label="Objetivo">
        ${goals.map((g) => `
          <button type="button" class="option" role="radio" aria-checked="${draft.goal === g.id}" data-action="pick-goal" data-id="${g.id}">
            <span class="option__text"><span class="option__title">${g.title}</span><span class="option__desc">${g.desc}</span></span>
            <span class="option__dot">${draft.goal === g.id ? icon.check(14) : ''}</span>
          </button>`).join('')}
      </div>
      <div class="stack">
        <h2 class="section-title" id="dias">Em quais dias você treina?</h2>
        ${dayPicker(draft.trainingDays, 'dias')}
        <span class="split-chip">${icon.layers(16)}<b>${SPLITS[splitForDays(draft.trainingDays.length)].name}</b><small>${SPLITS[splitForDays(draft.trainingDays.length)].desc}</small></span>
      </div>
      <div class="spacer"></div>
      <button type="button" class="btn btn--primary" data-action="save-onboarding">Continuar</button>
    </section>`,

  peso: () => `
    <section class="screen">
      <div class="topbar">
        <a class="icon-btn" href="#/objetivo" aria-label="Voltar">${icon.back(24)}</a>
      </div>
      <div class="mascot-row">
        ${mascot(120)}
        <div class="bubble"><h1 class="display" style="font-size:19px;font-weight:700">Quanto você pesa?</h1></div>
      </div>
      ${medidaForm()}
      <div class="spacer"></div>
      <button type="button" class="btn btn--primary" data-action="save-medida"${medida.nivel ? '' : ' disabled'}>Continuar</button>
      <button type="button" class="btn btn--ghost" data-action="skip-medida">Agora não</button>
    </section>`,

  trilha: () => {
    const aberto = parseRoute().param && workoutByKey(decodeKey(parseRoute().param));
    if (aberto) return workoutPage(aberto, '#/trilha') + (picker ? levelSheet(picker) : '');
    const curN = currentUnitN();
    const cur = currentLesson();
    const offsets = [0, -50, 50, 10, -50, 20];
    const goal = goals.find((g) => g.id === profile.goal);
    const done = new Set(profile.completedLessons);
    const skipped = new Set(profile.skippedLessons || []);
    const curUnitL = unitN(curN).lessons;
    const doneInWeek = curUnitL.filter((l) => done.has(l.id)).length;
    const deloadBanner = deloadSuggested() ? `<div class="deload-card" role="region" aria-label="Semana leve"><b>Hora de uma semana leve?</b><span>Já se passaram ${DELOAD_EVERY} semanas de treino pesado. Uma semana com 15% menos carga ajuda a recuperar e voltar mais forte.</span><div class="deload-card__row"><button type="button" class="btn btn--primary" data-action="start-deload">Fazer semana leve</button><button type="button" class="btn btn--ghost" data-action="skip-deload">Agora não</button></div></div>` : (isDeload(curN) ? `<div class="deload-card deload-card--on" role="status"><b>Semana leve ativa</b><span>Cargas 15% menores nesta semana. Depois dela, tudo volta ao normal.</span></div>` : '');
    // As que passaram ficam para trás (acima), a próxima fica para frente (abaixo). As mais antigas entram pelo botão do topo.
    const from = Math.max(1, curN - semanasAtras);
    const shown = Array.from({ length: curN + 2 - from }, (_, i) => unitN(from + i));
    // Semana passada com treino pulado: dá para voltar a ela. A próxima: dá para pular direto.
    const mudaSemana = (u) => (u.n > curN
      ? `<button type="button" class="btn btn--ghost" data-action="skip-week">Pular para a semana ${u.n}</button>`
      : puladosDe(u.n).length ? `<button type="button" class="btn btn--ghost" data-action="back-week" data-n="${u.n}">Voltar para a semana ${u.n}</button>` : '');
    const antes = from > 1 ? `<button type="button" class="wk-antes" data-action="more-weeks">${icon.up(18)} Semana ${from - 1}</button>` : '';

    const statsBar = `<div class="stats">
        <span class="stats__goal">${icon.dumbbell(18)}${goal ? esc(goal.short) : 'Treino'}</span>
        <div class="stats__list">
          <span class="stat stat--streak" aria-label="Sequência de ${profile.streak} dias">${icon.flame()}${profile.streak}</span>
          <span class="stat stat--freeze" aria-label="${profile.freezes} congelamentos">${icon.freeze()}${profile.freezes}</span>
          <span class="stat stat--xp" aria-label="${fmtNum(profile.xp)} pontos de experiência">${icon.bolt()}${fmtNum(profile.xp)}</span>
        </div>
      </div>`;

    // ----- Semana em lista (padrão). A trilha continua disponível pelo Perfil. -----
    const progId = session?.started && !session.lesson.free ? session.lesson.id : null;
    const lessonRow = (l, n) => {
      const wk = workoutOf(l);
      const title = lessonTitle(l);
      const special = l.type === 'chest' || l.type === 'trophy';
      const isDone = done.has(l.id);
      const isCurrent = !isDone && n === curN && (progId ? l.id === progId : !!cur && l.id === cur.id);
      let plan = [], st = null;
      if (!special) { try { plan = planFor(l, levels[1].id); st = planStats(plan); } catch { /* sem plano */ } }
      const img = plan.map((it) => exercises[it.id]?.img).find(Boolean);
      const info = st ? `${exCount(st.exercises)} · ${st.minutes} min` : '';
      const thumb = img ? `<img class="wk__photo" src="assets/ex/${img}-0.webp" alt="" width="62" height="62" loading="lazy">`
        : `<span class="wk__photo">${l.type === 'chest' ? icon.chest(30) : l.type === 'trophy' ? icon.trophy(28) : muscle(wk.ico, 30)}</span>`;
      if (isCurrent) {
        return `<li class="wk wk--now"><span class="wk__dot" aria-hidden="true"></span>
          <button type="button" class="wk__card" data-action="open-lesson" data-id="${l.id}">
            ${img ? `<img src="assets/ex/${img}-0.webp" alt="" width="420" height="160">` : ''}
            <span class="wk__body"><b>${esc(title)}</b>${info ? `<small>${info}</small>` : ''}<span class="btn btn--primary">${icon.playLine(20)} ${progId ? 'Continuar' : 'Começar'}</span></span>
          </button></li>`;
      }
      const stars = (profile.lessonStars || {})[l.id] ?? 3;
      const skip = skipped.has(l.id) && !isDone;
      return `<li class="wk ${isDone ? 'wk--done' : skip ? 'wk--skipped' : ''}"><span class="wk__dot" aria-hidden="true"></span>
        <button type="button" class="wk__row" data-action="open-lesson" data-id="${l.id}">${thumb}
          <span class="wk__text"><b>${esc(title)}</b><small>${[info, skip ? 'pulado' : ''].filter(Boolean).join(' · ')}</small></span>
          ${isDone ? starsHtml(stars, 18) : ''}
        </button></li>`;
    };
    const weekCover = (unit, top = '') => {
      const count = unit.lessons.filter((l) => done.has(l.id)).length;
      const H = unit.n === curN ? 1 : 2;
      // O Treinitto faz o treino da vez; se já treinou hoje, descansa.
      const lesson = unit.n === curN ? unit.lessons.find((l) => l.id === progId) || cur : null;
      const scene = !lesson ? 'hi' : profile.lastWorkoutDate === today() && !session?.started ? 'rest' : lesson.type === 'trophy' ? 'trophy' : workoutOf(lesson)?.ico || 'hi';
      return `<header class="cover ${top ? 'cover--first' : ''}" style="background-color:${phaseColor(unit.n)}">${top}
        ${sceneSvg(scene, myAvatar(), 'cover__scene', Boolean(top))}
        <div class="cover__text">
          <span class="cover__eyebrow">${unit.eyebrow}</span>
          <span class="cover__num" role="img" aria-label="${count} de ${unit.lessons.length} treinos feitos">${count}<i>/${unit.lessons.length}</i></span>
          <h${H} class="cover__title">${esc(unit.title)}</h${H}>
          ${unit.n === curN && canCloseWeek() ? '<button type="button" class="unit__close" data-action="ask-week">Fechar semana</button>' : ''}
        </div></header>`;
    };
    if (profile.homeView !== 'trail') {
      return `
    <section class="screen screen--nav screen--week">
      ${antes}${shown.map((u) => `<div class="week-page ${u.n === curN ? 'week-page--now' : ''}">
        ${u.n === curN ? weekCover(u, statsBar) + (deloadBanner || moment()) : weekCover(u)}
        <ol class="wk-list" aria-label="Treinos da semana ${u.n}">${u.lessons.map((l) => lessonRow(l, u.n)).join('')}</ol>
        ${u.n === curN ? '' : mudaSemana(u)}
      </div>`).join('')}
      <div class="spacer"></div>
      ${bottomNav('trilha')}
    </section>
    ${picker ? levelSheet(picker) : ''}`;
    }

    const unitBlock = (unit) => {
      const nodes = unit.lessons.map((l, i) => {
        const x = offsets[i % offsets.length];
        const wk = workoutOf(l);
        const title = lessonTitle(l);
        const isDone = done.has(l.id);
        // O treino em andamento (mesmo fora de ordem) é o que fica em destaque.
        const progId = session?.started && !session.lesson.free ? session.lesson.id : null;
        const isCurrent = !isDone && (progId ? l.id === progId : !!cur && l.id === cur.id);
        const inProg = isCurrent && !!progId;
        const openIcon = l.type === 'chest' ? icon.chest(30) : l.type === 'trophy' ? icon.trophy(28) : `${muscle(wk.ico, 36)}`;
        let node;
        const stars = (profile.lessonStars || {})[l.id] ?? 3;
        if (isDone) node = `<button type="button" class="node node--done" data-action="open-lesson" data-id="${l.id}" aria-label="${esc(title)}, concluído com ${stars} estrelas. Ver o treino">${openIcon}</button>${starsHtml(stars, 22, 'stars--node')}`;
        else if (skipped.has(l.id) && !isCurrent) node = `<button type="button" class="node node--skipped" data-action="open-lesson" data-id="${l.id}" aria-label="${esc(title)}, pulado. Fazer agora">${openIcon}</button>`;
        else if (isCurrent) node = `<span class="start-tip ${inProg ? 'start-tip--ring' : ''}" aria-hidden="true">${inProg ? 'CONTINUAR' : 'COMEÇAR'}</span><span class="node-wrap">${inProg ? progressRing() : ''}<button type="button" class="node node--current" data-action="open-lesson" data-id="${l.id}" aria-label="${esc(title)}, começar">${l.type === 'chest' ? icon.chest(36) : l.type === 'trophy' ? icon.trophy(36) : `${muscle(wk.ico, 44)}`}</button></span>`;
        // Qualquer treino pode ser feito: a pessoa escolhe. O "da vez" só fica em destaque.
        else node = `<button type="button" class="node node--open" data-action="open-lesson" data-id="${l.id}" aria-label="${esc(title)}">${openIcon}</button>`;
        const label = wk.short;
        const info = !isDone && l.type !== 'chest' && l.type !== 'trophy' ? (() => { try { const st = planStats(planFor(l, levels[0].id)); return `${st.exercises} exerc. · ${st.minutes} min`; } catch { return ''; } })() : '';
        return `<li class="path__item ${isCurrent ? 'path__item--current' : ''}" style="--x:${x}px">${node}<span class="node__label ${isDone ? 'node__label--done' : isCurrent ? '' : 'node__label--open'}" aria-hidden="true">${esc(label)}${skipped.has(l.id) && !isDone ? ' · pulado' : ''}</span>${info ? `<span class="node__info" aria-hidden="true">${info}</span>` : ''}</li>`;
      }).join('');

      return `
      <div class="unit-zone ${unit.n === curN ? '' : 'unit-zone--fora'}">
        <div class="unit ${unit.n > curN ? 'unit--next' : ''}">
          <div class="unit__text">
            <span class="unit__eyebrow">${unit.eyebrow} · ${esc(SPLITS[unit.split].name.toUpperCase())}</span>
            <h${unit.n === curN ? 1 : 2} class="unit__title">${esc(unit.title)}</h${unit.n === curN ? 1 : 2}>
            <span class="unit__prog"><i style="width:${Math.round(unit.lessons.filter((l) => done.has(l.id)).length / unit.lessons.length * 100)}%"></i></span>
            <span class="unit__foot">
              <span class="unit__count">${unit.lessons.filter((l) => done.has(l.id)).length} de ${unit.lessons.length} feitos</span>
              ${unit.n === curN && canCloseWeek() ? '<button type="button" class="unit__close" data-action="ask-week">Fechar semana</button>' : ''}
            </span>
          </div>
        </div>
        <ol class="path" aria-label="Treinos da semana ${unit.n}">${nodes}</ol>
        ${unit.n === curN ? '' : mudaSemana(unit)}
      </div>`;
    };

    return `
    <section class="screen screen--nav screen--trail">
      ${statsBar}
      ${curN > 2 ? `<span class="units-done">${icon.check(14)} ${curN - 1} ${curN - 1 > 1 ? "semanas concluídas" : "semana concluída"}</span>` : ''}
      ${deloadBanner || moment()}
      ${antes}
      ${shown.map(unitBlock).join('')}
      <div class="spacer"></div>
      ${bottomNav('trilha')}
    </section>
    ${picker ? levelSheet(picker) : ''}`;
  },

  treino: () => {
    if (!session) return views.trilha();
    if (session.view === 'list') return workoutList() + (session.adding ? addSheet() : session.swapFor !== null ? swapSheet(session.swapFor) : session.detailFor != null ? detailSheet(session.detailFor) : '');
    const { exIndex, sets, items, level } = session;
    const item = items[exIndex];
    const ex = exercises[item.id];
    const total = items.length;
    const currentSet = sets.findIndex((s) => !s.done);
    const allDone = currentSet === -1;
    const active = session.status.filter((st) => st !== 'skipped').length || 1;
    const doneCount = session.status.filter((st) => st === 'done').length + (allDone ? 1 : 0);
    const pct = Math.round((doneCount / active) * 100);
    const newLoad = isNewLoad(item.id) && !sets.some((x) => x.done);
    // Dica/observação e vídeo/foto ficam recolhidos, para a carga aparecer sem rolar.
    const showMedia = session.mediaFor === exIndex;
    const last = lastSets(item.id);
    const canChange = !sets.some((x) => x.done);   // sem série feita: dá para pular ou deixar para depois

    const video = ex.youtubeId
      ? ytBox(ex)
      : `<a class="video" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' execução')}" target="_blank" rel="noopener" aria-label="Ver execução de ${esc(ex.name)} no YouTube">
          <span class="video__play">${icon.play()}</span><span class="video__label">Ver execução no YouTube</span></a>`;

    const rows = sets.map((s, i) => {
      const cls = s.done ? 'set--done' : i === currentSet ? 'set--current' : '';
      const editable = i === currentSet;
      const load = editable && ex.increment
        ? `<span class="stepper"><button type="button" data-action="load" data-d="-1" aria-label="Diminuir carga">−</button>${kgInput('set', s.load)}<button type="button" data-action="load" data-d="1" aria-label="Aumentar carga">+</button></span>`
        : `<span>${ex.increment ? fmtNum(s.load) : fmtLoad(s.load, ex)}</span>`;
      const reps = editable
        ? `<span class="stepper"><button type="button" data-action="reps" data-d="-1" aria-label="${ex.unit === 's' ? 'Menos segundos' : ex.unit === 'min' ? 'Menos minutos' : 'Menos repetições'}">−</button><span>${ex.unit === 'min' ? s.reps : fmtReps(s.reps, ex)}</span><button type="button" data-action="reps" data-d="1" aria-label="${ex.unit === 's' ? 'Mais segundos' : ex.unit === 'min' ? 'Mais minutos' : 'Mais repetições'}">+</button></span>`
        : `<span>${fmtReps(s.reps, ex)}</span>`;
      const lastDone = s.done && (i === currentSet - 1 || (allDone && i === sets.length - 1));
      const burst = session.popSet === i ? `<span class="burst" aria-hidden="true">${'<i></i>'.repeat(8)}</span>` : '';
      const circle = `<span class="set__check">${s.done ? icon.check() : ''}${burst}</span>`;
      const check = i === currentSet
        ? `<button type="button" class="set__tap" data-action="complete-set" aria-label="Concluir série ${i + 1}">${circle}</button>`
        : lastDone
          ? `<button type="button" class="set__tap" data-action="undo-set" aria-label="Desfazer série ${i + 1}">${circle}</button>`
          : `<span class="set__tap" aria-hidden="true">${circle}</span>`;
      const pop = session.popSet === i;
      return `<li class="set ${cls} ${pop ? 'set--pop' : ''}"><span>${i + 1}</span>${ex.unit === 'min' ? '' : load}${reps}${check}${pop ? `<span class="xp-float" aria-hidden="true">+${rules.xpPerSet} XP</span>` : ''}</li>`;
    }).join('');

    const isLast = nextPending(exIndex) === -1;
    const action = allDone
      ? `${ex.increment ? `<p class="notice">${gain(sets[0].load, nextLoad(item, sets), ex) > 0 ? `${icon.trend(18)} Próximo: ${fmtLoad(nextLoad(item, sets), ex)}` : `${icon.weight(18)} Próximo: ${fmtLoad(sets[0].load, ex)}`}</p>` : ''}
         <button type="button" class="btn btn--primary" data-action="next-exercise">${isLast ? `${icon.flag(22)} Finalizar` : `Próximo ${icon.arrow(22)}`}</button>`
      : `         ${session.restDoneFlash ? `<p class="notice notice--go">${icon.flame2(18)} Bora!</p>` : ''}
         <button type="button" class="btn btn--primary" data-action="complete-set">${icon.check(22)} ${ex.unit === 'min' && sets.length === 1 ? 'Concluir' : `Concluir série ${currentSet + 1}`}</button>
         ${item.rest && sets.some((x) => x.done) ? `<button type="button" class="btn btn--ghost" data-action="start-rest">${icon.timer(20)} Descansar ${item.rest} s</button>` : ''}`;

    const dropBtn = item.added
      ? `<button type="button" class="ex-link" data-action="remove-ex" data-i="${exIndex}">${icon.close(18)} Remover</button>`
      : canChange ? `<button type="button" class="ex-link" data-action="skip-ex" data-i="${exIndex}">${icon.close(18)} Pular</button>` : '';
    const swapBtn = !allDone ? `<button type="button" class="ex-link" data-action="open-swap" data-i="${exIndex}">${icon.swap(18)} Trocar</button>` : '';
    const laterBtn = canChange && exIndex < total - 1 ? `<button type="button" class="ex-link" data-action="move-later" data-i="${exIndex}">${icon.clock(18)} Deixar para depois</button>` : '';
    const loadHead = ex.assisted ? 'kg de ajuda' : ex.increment ? `kg${ex.perSide ? ' cada' : ''}` : 'carga';

    return `
    <section class="screen screen--ex">
      <div class="topbar">
        <button type="button" class="icon-btn" data-action="open-list" aria-label="Voltar para a lista de exercícios">${icon.back(24)}</button>
        ${exDots(exIndex)}
        <span class="xp-pill">${icon.bolt(18)}+${session.xp}</span>
      </div>
      <div class="ex-head">
        <button type="button" class="ex-head__media" data-action="toggle-media" aria-expanded="${showMedia}" aria-label="Ver vídeo e foto">${ex.img ? `<img src="assets/ex/${ex.img}-0.webp" alt="" width="96" height="72">` : icon.dumbbell(32)}<span aria-hidden="true">${showMedia ? icon.up(18) : icon.playLine(16)}</span></button>
        <div class="ex-head__text">
          <h1 class="display">${esc(ex.name)}</h1>
          <small>${fmtPlan(item, ex)}${item.rest ? ` · descanso ${item.rest} s` : ''}</small>
          ${last ? '' : `<span class="tag tag--new">${icon.flame2(14)}Novo</span>`}
        </div>
      </div>
      ${showMedia ? mediaBox(ex, video) : ''}
      <div class="ex-folds">
        ${item.note ? `<p class="ex-note">${esc(item.note)}</p>` : ''}
        ${comoRow(item.id, exIndex)}
        ${warmupBlock()}
      </div>
      ${last ? `<p class="last-time">${icon.history(20)}<span>Última vez</span><b>${esc(last)}</b></p>` : ''}
      <div class="sets ${ex.unit === 'min' ? 'sets--min' : ''}">
        ${newLoad ? `<p class="sets__hint">${temMedida() && !ex.custom ? `Sugestão para os seus ${fmtNum(lastWeight().kg)} kg. Ajuste na série 1.` : 'Ajuste a carga na série 1.'}</p>` : ''}
        <div class="sets__head"><span aria-label="Série">#</span>${ex.unit === 'min' ? '' : `<span>${loadHead}</span>`}<span>${ex.unit === 's' ? 'segundos' : ex.unit === 'min' ? 'minutos' : 'reps'}</span><span></span></div>
        <ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">${rows}</ol>
        ${ex.unit === 'min' ? '' : `<button type="button" class="set-add" data-action="add-set">${icon.plus(18)} Adicionar série</button>`}
        ${sets.length > item.sets && !sets[sets.length - 1].done ? '<button type="button" class="linkbtn" data-action="remove-set">Remover série extra</button>' : ''}
      </div>
      <div class="spacer"></div>
      ${action}
      ${swapBtn || laterBtn || dropBtn ? `<div class="ex-links">${swapBtn}${laterBtn}${dropBtn}</div>` : ''}
    </section>
    ${session.swapFor !== null ? swapSheet(session.swapFor) : session.comoFor === exIndex && !session.restLeft ? comoSheet(item.id) : ''}
    ${session.restLeft > 0 ? restOverlay(ex, sets, currentSet) : ''}`;
  },

  concluido: () => {
    if (!lastResult) return views.trilha();
    return `
    <section class="screen done">
      <div class="spacer"></div>
      ${lastResult.key && fotos.mini(lastResult.key) ? '' : `<div class="done__mascot">${mascot(200, myAvatar(), { anim: lastResult.loads.some((l) => l.pr) ? 'recorde' : 'pronto', vez: true })}</div>`}
      <h1 class="display">Perfetto!</h1>
      ${lastResult.loads.some((l) => l.pr) ? `<p class="done__cheer">Recorde novo: ${esc(lastResult.loads.filter((l) => l.pr).map((l) => l.name).join(', '))}</p>` : ''}
      ${lastResult.weekDone ? `<p class="done__cheer">Semana ${lastResult.weekDone} completa</p>` : ''}
      ${starsHtml(lastResult.stars ?? 3, 40, 'stars--big')}
      <p class="muted" style="font-weight:700">${esc(lastResult.title)} concluído${lastResult.skipped ? ` · ${lastResult.skipped} ${lastResult.skipped > 1 ? 'exercícios ficaram de fora' : 'exercício ficou de fora'}` : ''}</p>
      <p class="done__summary">${lastResult.minutes ? `<span>${icon.timer(18)}${lastResult.minutes} min</span>` : ''}<span>${icon.layers(18)}${lastResult.sets} ${lastResult.sets === 1 ? 'série' : 'séries'}</span>${lastResult.volume ? `<span>${icon.weight(18)}${fmtNum(lastResult.volume)} kg</span>` : ''}</p>
      <div class="done__cards">
        <div class="done__card"><strong style="color:var(--gold-text)">+${lastResult.xp}</strong><span>XP</span></div>
        <div class="done__card"><strong style="color:#B4530F">+${lastResult.coins ?? 0}</strong><span>MOEDAS</span></div>
        <div class="done__card"><strong style="color:var(--orange-text)">${lastResult.streak}</strong><span>NA SEQUÊNCIA</span></div>
      </div>
      ${lastResult.key ? fotoBox(lastResult.key) : ''}
      ${lastResult.levelUp ? `<div class="levelup" role="status">
        <span class="levelup__badge">${lastResult.levelUp.level}</span>
        <span><b>Subiu para o nível ${lastResult.levelUp.level}!</b><small>Agora você é ${esc(lastResult.levelUp.title)}${lastResult.levelUp.evolved ? ` · o Treinitto evoluiu para <b>${esc(lastResult.levelUp.stageName)}</b>` : ''}</small></span>
      </div>` : ''}
      ${lastResult.newBadges?.length ? `<div class="newbadges" role="status">
        <h2 class="section-title">${lastResult.newBadges.length > 1 ? 'Novas conquistas' : 'Nova conquista'}</h2>
        <ul>${lastResult.newBadges.map((b) => `<li><button type="button" class="ach" data-action="ver-emblema" data-id="${b.id}" aria-haspopup="dialog">${badge(b, 56)}<span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></span></button></li>`).join('')}</ul>
      </div>` : ''}
      ${lastResult.loads.length ? `<div class="done__loads">
        <h2 class="section-title">Cargas do próximo treino</h2>
        <ul>${lastResult.loads.map((l) => `<li><span>${esc(l.name)}</span><span>${fmtLoad(l.load, l.ex)}${l.up ? (l.ex.assisted ? ' ↓' : ' ↑') : l.down ? (l.ex.assisted ? ' ↑' : ' ↓') : ''}${l.pr ? ` <span class="pr-medal">${icon.medal(16)}</span> recorde!` : ''}</span></li>`).join('')}</ul>
      </div>` : ''}
      <div class="spacer"></div>
      <a class="btn btn--primary" href="#/trilha">Continuar ${icon.arrow(22)}</a>
      ${lastResult.key ? `<button type="button" class="btn btn--ghost" data-action="open-share" data-key="${esc(lastResult.key)}">${icon.camera(20)} Compartilhar treino</button>` : ''}
    </section>${share ? shareSheet() : ''}`;
  },

  liga: () => {
    const shield = (fill, size, label, stroke = '') =>
      `<svg width="${size}" height="${Math.round(size * 1.08)}" viewBox="0 0 24 26" role="img" aria-label="${label}"><path d="M12 1l10 4v7c0 7-4.5 11-10 13C6.5 23 2 19 2 12V5z" fill="${fill}" ${stroke}/></svg>`;
    const colors = ['#7A5AC9', '#1F6FB2', '#B4530F', '#C02A6B', '#2F7D7A', '#6B635B', '#8A4FB5', '#B42A1A'];
    const list = league || [];
    const n = list.length;

    const rows = list.map((p, i) => {
      const initials = p.me ? 'VC' : p.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      const bg = p.me ? 'var(--green-d)' : colors[i % colors.length];
      const row = `<li class="rank-row ${p.me ? 'rank-row--me' : ''}">
        <span class="rank-row__pos rank-row__pos--${i + 1}">${i + 1}</span>
        <span class="avatar" style="background:${bg}" aria-hidden="true">${esc(initials)}</span>
        <span class="rank-row__name">${p.me ? 'Você' : esc(p.name)}</span>
        <span class="rank-row__xp">${fmtNum(p.weeklyXp)} XP</span></li>`;
      const up = i === rules.promoteTop - 1 && n > rules.promoteTop ? '<li class="zone zone--up" aria-hidden="true">ZONA DE PROMOÇÃO</li>' : '';
      const down = i === n - rules.demoteBottom - 1 && n > rules.promoteTop + rules.demoteBottom ? '<li class="zone zone--down" aria-hidden="true">ZONA DE REBAIXAMENTO</li>' : '';
      return row + up + down;
    }).join('');

    const daysLeft = 7 - daysBetween(weekStart(), today());

    return `
    <section class="screen screen--nav">
      <div class="league__badges">
        ${shield('#C27A3A', 52, 'Liga Bronze, atual', 'stroke="#7A4618" stroke-width="1.5"')}
        ${shield('#C9D1D8', 38, 'Liga Prata')}
        ${shield('#EBD9A6', 38, 'Liga Ouro')}
        ${shield('#B9DEC8', 38, 'Liga Esmeralda')}
        ${shield('#C3DDF2', 38, 'Liga Diamante')}
      </div>
      <div class="league__head">
        <h1 class="display">Liga Bronze</h1>
        <p class="muted" style="font-weight:600">Os ${rules.promoteTop} primeiros sobem para a Liga Prata</p>
        <span class="pill">${icon.clock(16)}Termina em ${daysLeft} ${daysLeft === 1 ? 'dia' : 'dias'}</span>
      </div>
      ${league ? `<ol class="ranking" aria-label="Classificação da semana">${rows}</ol>` : '<div class="skeleton" role="status" aria-label="Carregando a liga"><i></i><i></i><i></i><i></i><i></i></div>'}
      <div class="spacer"></div>
      ${bottomNav('liga')}
    </section>`;
  },

  // Telas ainda não desenhadas
  treinos: () => treinosView(),
  perfil: () => perfilView(),
  entrar: () => `
    <section class="screen">
      <div class="welcome__logo" aria-hidden="true">treinitto</div>
      <div class="mascot-row">${mascot(84)}<p class="bubble">Ciao! Entre ou crie sua conta e eu guardo seu perfil e seu progresso.</p></div>
      ${accountCard()}
    </section>`
};

// Barrinhas de progresso: uma por exercício, na ordem da lista. Toque para ir até ele.
// verde = feito · verde pela metade = algumas séries · amarelo com anel = exercício atual · tracejado = pulado · cinza = falta
function exDots(current) {
  const dots = session.items.map((it, i) => {
    const sets = session.allSets[i];
    const done = session.status[i] === 'done' || (session.started && session.status[i] === 'pending' && allSetsDone(i));
    const some = sets.some((x) => x.done);
    const cls = [done ? 'on' : some ? 'part' : '', session.status[i] === 'skipped' ? 'skip' : '', i === current ? 'now' : ''].filter(Boolean).join(' ');
    const label = `${i + 1}. ${exercises[it.id].name}: ${done ? 'feito' : session.status[i] === 'skipped' ? 'pulado' : some ? 'em andamento' : 'falta fazer'}`;
    return `<button type="button" class="${cls}" data-action="go-exercise" data-i="${i}" aria-label="${esc(label)}"${i === current ? ' aria-current="step"' : ''}></button>`;
  }).join('');
  return `<div class="ex-dots">${dots}</div>`;
}

function warmupBlock() {
  const w = session.warmup;
  if (!w || w.index !== session.exIndex || session.sets.some((x) => x.done)) return '';
  const ex = exercises[session.items[w.index].id];
  const rows = w.sets.map((st, i) => `<li><button type="button" class="warm ${st.done ? 'warm--done' : ''}" data-action="warmup" data-i="${i}" aria-pressed="${st.done}">
      <span class="warm__check">${st.done ? icon.check(14) : ''}</span>
      <span>${fmtLoad(st.load, ex)} × ${st.reps}</span></button></li>`).join('');
  const open = session.warmFor === session.exIndex;
  const summary = w.sets.every((st) => st.done) ? `${icon.check(14)} feito` : w.sets.map((st) => `${fmtNum(st.load)} kg × ${st.reps}`).join(' · ');
  return `<button type="button" class="ex-fold" data-action="toggle-warm" aria-expanded="${open}">${icon.flame2(18)}<span>Aquecimento</span><small>${summary}</small>${open ? icon.up(18) : icon.down(18)}</button>
  ${open ? `<div class="warmup"><ul>${rows}</ul></div>` : ''}`;
}

// Folha de detalhe: toque no exercício da lista, só para ver como é (sem começar).
function detailSheet(i) {
  const item = session.items[i];
  if (session.comoFor === i) return comoSheet(item.id);   // no lugar desta janela; o X volta para ela
  const ex = exercises[item.id];
  const state = session.status[i];
  const video = ex.youtubeId
    ? ytBox(ex)
    : `<a class="video" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' execução')}" target="_blank" rel="noopener" aria-label="Ver execução de ${esc(ex.name)} no YouTube"><span class="video__play">${icon.play()}</span><span class="video__label">Ver execução no YouTube</span></a>`;
  const load = ex.increment && !isNewLoad(item.id) ? `<span class="tag">${icon.weight(14)}${fmtLoad(session.allSets[i][0].load, ex)}</span>` : '';
  const go = state === 'done' ? '' : state === 'skipped'
    ? `<button type="button" class="btn btn--primary" data-action="go-exercise" data-i="${i}">${icon.playLine(22)} Voltar e fazer</button>`
    : `<button type="button" class="btn btn--primary" data-action="go-exercise" data-i="${i}">${icon.playLine(22)} ${session.started ? 'Fazer agora' : 'Começar por este'}</button>`;
  return `
  <div class="sheet-backdrop" data-action="close-detail"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title" tabindex="-1">
    <div class="sheet__head">
      <div>
        <span class="eyebrow">${icon.target(14)} ${esc(ex.group).toUpperCase()}</span>
        <h2 class="display sheet__title" id="detail-title">${esc(ex.name)}</h2>
        <span class="tags"><span class="tag">${icon.repeat(14)}${item.sets}×${fmtTarget(item, ex)}</span>${load}<span class="tag">${icon.timer(14)}${item.rest}s</span></span>
        ${item.note ? `<p class="ex-note">${esc(item.note)}</p>` : ''}
      </div>
      <button type="button" class="icon-btn" data-action="close-detail" aria-label="Fechar">${icon.close(24)}</button>
    </div>
    ${mediaBox(ex, video)}
    ${comoRow(item.id, i)}
    ${go}
    ${state === 'pending' && !allSetsDone(i) ? `<button type="button" class="btn btn--ghost" data-action="open-swap" data-i="${i}">${icon.swap(20)} Trocar exercício</button>` : ''}
    ${state === 'pending' && !item.added && !session.allSets[i].some((x) => x.done) ? `<button type="button" class="btn btn--ghost" data-action="skip-ex" data-i="${i}">${icon.close(18)} Pular hoje</button>` : ''}
    ${item.added ? `<button type="button" class="btn btn--ghost btn--danger" data-action="remove-ex" data-i="${i}">${icon.close(18)} Remover do treino</button>` : ''}
  </div>`;
}

// Folha de troca: exercícios parecidos para a mesma função.
const swapOptions = (i) => {
  const item = session.items[i];
  const original = item.swappedFrom || item.id;
  return [...new Set([original, ...(alternatives[original] || []), ...(alternatives[item.id] || [])])].filter((id) => id !== item.id);
};

// Depois de tirar ou inserir um exercício, os índices guardados precisam acompanhar.
function remapIndexes(fn) {
  session.exIndex = fn(session.exIndex);
  if (session.warmup) session.warmup.index = fn(session.warmup.index);
  ['mediaFor', 'warmFor'].forEach((k) => { if (typeof session[k] === 'number') session[k] = fn(session[k]); });
}

// Troca o exercício i por newId, mantendo séries e (no treino da academia) a prescrição da ficha.
// Se já há séries feitas, elas ficam no exercício antigo e o novo entra em seguida com as que faltam.
function swapInto(i, newId) {
  const old = session.items[i];
  const sets = session.allSets[i];
  const done = sets.filter((x) => x.done);
  const split = done.length > 0 && done.length < sets.length;
  const count = split ? sets.length - done.length : old.sets;
  const original = old.swappedFrom || old.id;
  // Recalcula faixa e descanso para o tipo do exercício novo (composto/isolado), mantendo as séries.
  const rx = prescribe([{ id: newId, sets: count, fixed: exercises[newId].unit === 's' ? (exercises[old.id].unit === 's' ? old.repMin : 30) : undefined }], profile.goal || 'massa', session.level.id)[0];
  // Treino da academia: a prescrição é da ficha, então só troca o exercício (sem a observação do antigo).
  // De musculação para cardio (ou o contrário) nada da prescrição antiga serve. Entre cardios, o tempo continua.
  const tipoMudou = isCardio(newId) !== isCardio(old.id);
  const next = tipoMudou ? { ...old, id: newId, repMin: rx.repMin, repMax: rx.repMax, rest: rx.rest, custom: undefined, perSet: undefined, note: undefined }
    : old.custom ? { ...old, id: newId, note: undefined }
    : isCardio(newId) ? { ...old, id: newId } : { ...old, id: newId, repMin: rx.repMin, repMax: rx.repMax, rest: rx.rest };
  next.sets = !tipoMudou ? count : isCardio(newId) ? 1 : 3;
  next.def = exercises[newId].custom ? exercises[newId] : undefined;
  if (next.id === original) delete next.swappedFrom; else next.swappedFrom = original;
  if (split) {
    // Exercício dividido não sobe nem desce carga: fez menos séries que o previsto de propósito.
    next.partial = true;
    if (old.perSet && !tipoMudou) next.perSet = old.perSet.slice(done.length);
    session.items[i] = { ...old, sets: done.length, partial: true, perSet: old.perSet?.slice(0, done.length) };
    session.allSets[i] = done;
    session.status[i] = 'done';
    const current = session.exIndex === i;
    remapIndexes((k) => (k > i ? k + 1 : k));
    session.items.splice(i + 1, 0, next);
    session.allSets.splice(i + 1, 0, buildSets(next));
    session.status.splice(i + 1, 0, 'pending');
    if (current) { stopRest(); session.exIndex = i + 1; }
  } else {
    session.items[i] = next;
    session.allSets[i] = buildSets(next);
    if (session.warmup && session.warmup.index === i) session.warmup = buildWarmup(i);
  }
  session.sets = session.allSets[session.exIndex];
  closeSwap();
}
function closeSwap() {
  session.swapFor = null;
  session.missingPick = false;
  session.creating = false;
  session.addQuery = '';
}

// Só para exercícios adicionados (os do plano são pulados, para não sumirem do histórico como "não feito").
async function removeExercise(i) {
  const done = session.allSets[i].filter((x) => x.done).length;
  if (done && !(await confirma(`Remover ${exercises[session.items[i].id].name}?`, done > 1 ? `As ${done} séries feitas não serão salvas.` : 'A série feita não será salva.', 'Remover', { perigo: true }))) return;
  const current = session.exIndex === i;
  if (current) stopRest();
  session.xp = Math.max(0, session.xp - done * rules.xpPerSet);
  session.items.splice(i, 1);
  session.allSets.splice(i, 1);
  session.status.splice(i, 1);
  if (session.warmup?.index === i) session.warmup = null;
  remapIndexes((k) => (k > i ? k - 1 : k));
  session.exIndex = Math.max(0, Math.min(session.exIndex, session.items.length - 1));
  session.sets = session.allSets[session.exIndex] || [];
  session.detailFor = null;
  if (current) session.view = 'list';
}

// Exercícios que a academia não tem são trocados pela primeira alternativa disponível, em todo treino.
function applyUnavailable(it) {
  if (!profile.unavailable?.[it.id]) return it;
  const alt = [profile.substitutes?.[it.id], ...(alternatives[it.id] || [])].find((a) => a && exercises[a] && !profile.unavailable[a]);
  if (!alt) return it;
  const rx = prescribe([{ id: alt, sets: it.sets, fixed: it.repMin }], profile.goal || 'massa', 'normal')[0];
  const next = it.custom ? { ...it, id: alt, note: undefined } : { ...it, id: alt, repMin: rx.repMin, repMax: rx.repMax, rest: rx.rest };
  next.def = exercises[alt].custom ? exercises[alt] : undefined;
  next.swappedFrom = it.id;
  return next;
}

function ensureStarted() {
  if (!session.started) { session.startedAt = Date.now(); session.started = true; }
}

function markDone(i) {
  session.allSets[i].forEach((st) => { if (!st.done) { st.done = true; session.xp += rules.xpPerSet; } });
  session.status[i] = 'done';
}

// ---------- Adicionar exercício ao treino ----------
const CATEGORIES = [['Peito', /^Peito/], ['Costas', /^Costas/], ['Ombros', /^(Ombro|Trapézio)/], ['Bíceps', /^Bíceps/], ['Tríceps', /^Tríceps/],
  ['Quadríceps', /^Quadríceps/], ['Posterior e glúteos', /^(Posterior|Glúteos)/], ['Panturrilha', /^Panturrilha/], ['Abdômen', /^Abdômen/], ['Cardio', /^Condicionamento/]];
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const categoryOf = (id) => CATEGORIES.find(([, re]) => re.test(exercises[id].group))?.[0];
const byName = (a, b) => exercises[a].name.localeCompare(exercises[b].name, 'pt-BR');
const pickQuery = () => (fsheet ? fsheet.query || '' : session?.addQuery || '');
const searchWords = () => plain(pickQuery()).split(' ');

// Grupos de exercícios com busca. "searchOnly" só aparece quando a pessoa digita.
function pickList(groups, action, note) {
  const words = searchWords();
  const typing = Boolean(plain(pickQuery()));
  let shown = 0;
  const html = groups.map(([title, ids, searchOnly]) => {
    let visible = 0;
    const rows = ids.map((id) => {
      const ex = exercises[id];
      const key = plain(`${ex.name} ${categoryOf(id) || ''} ${ex.group}`);
      const hidden = !words.every((w) => key.includes(w));
      if (!hidden) visible += 1;
      const { disabled, meta } = note(id);
      const photo = ex.img ? `<img class="ex-row__photo" src="assets/ex/${ex.img}-0.webp" alt="" loading="lazy" width="56" height="56">` : `<span class="ex-row__photo">${icon.dumbbell(24)}</span>`;
      return `<li class="add-row" data-key="${esc(key)}"${hidden ? ' hidden' : ''}><button type="button" class="ex-row__main" data-action="${action}" data-id="${id}"${disabled ? ' disabled' : ''}>${photo}<span class="ex-row__text"><b>${esc(ex.name)}</b>${meta ? `<small>${esc(meta)}</small>` : ''}</span>${action === 'do-add' && !disabled ? icon.plus(20) : ''}</button></li>`;
    }).join('');
    const off = (searchOnly && !typing) || !visible;
    if (!off) shown += visible;
    return ids.length ? `<section class="add-group"${searchOnly ? ' data-search-only' : ''}${off ? ' hidden' : ''}><h3 class="section-title">${title}</h3><ul>${rows}</ul></section>` : '';
  }).join('');
  return `<div class="add-list">${html}<p class="add-none muted"${shown ? ' hidden' : ''}>Nenhum exercício encontrado.</p>
    <button type="button" class="btn btn--ghost add-create" data-action="open-create">${icon.plus(18)} Criar exercício</button></div>`;
}
const searchBox = () => `<input class="add-search" data-search type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar exercício" aria-label="Buscar exercício" value="${esc(pickQuery())}">`;

// Formulário do exercício próprio: fica dentro da mesma janela.
function createForm(group, submit) {
  return `<form class="create" data-form="custom">
    <label class="field"><span>Nome</span><input class="add-search" name="name" required maxlength="40" autocomplete="off" value="${esc(pickQuery().trim())}"></label>
    <label class="field"><span>Grupo</span><select class="add-search" name="group">${CATEGORIES.map(([name]) => {
      const value = name === 'Posterior e glúteos' ? 'Posterior de coxa' : name === 'Cardio' ? 'Condicionamento' : name;
      return `<option value="${value}"${name === group ? ' selected' : ''}>${name}</option>`;
    }).join('')}</select></label>
    <label class="create__check"><input type="checkbox" name="weighted" checked> Usa carga em kg</label>
    <button type="submit" class="btn btn--primary">${submit}</button>
    <button type="button" class="btn btn--ghost" data-action="close-create">Voltar</button>
  </form>`;
}
function sheetFrame(close, titleId, title, sub, body, cls = 'sheet--add') {
  return `
  <div class="sheet-backdrop" data-action="${close}"></div>
  <div class="sheet ${cls}" role="dialog" aria-modal="true" aria-labelledby="${titleId}" tabindex="-1">
    <div class="sheet__head">
      <div><h2 class="display sheet__title" id="${titleId}">${title}</h2>${sub ? `<p class="ex-summary">${sub}</p>` : ''}</div>
      <button type="button" class="icon-btn" data-action="${close}" aria-label="Fechar">${icon.close(24)}</button>
    </div>
    ${body}
  </div>`;
}

// Cardio: escolhe o tempo e toca no aparelho.
const CARDIOS = Object.keys(exercises).filter((id) => isCardio(id) && id !== 'cardio');
const cardioMin = () => profile.cardioMin || 20;
function cardioSheet() {
  const inList = new Set(session.items.map((it) => it.id));
  return sheetFrame('close-add', 'add-title', 'Adicionar cardio', '', `<div class="cardio-min">
      <button type="button" data-action="cardio-min" data-d="-5" aria-label="5 minutos a menos"${cardioMin() <= 5 ? ' disabled' : ''}>−</button>
      <p aria-live="polite"><b>${cardioMin()}</b> min</p>
      <button type="button" data-action="cardio-min" data-d="5" aria-label="5 minutos a mais"${cardioMin() >= 120 ? ' disabled' : ''}>+</button>
    </div>
    <div class="add-list"><ul>${CARDIOS.map((id) => { const ex = exercises[id], tem = inList.has(id); return `<li class="add-row"><button type="button" class="ex-row__main" data-action="do-cardio" data-id="${id}"${tem ? ' disabled' : ''}><img class="ex-row__photo" src="assets/ex/${ex.img}-0.webp" alt="" loading="lazy" width="56" height="56"><span class="ex-row__text"><b>${esc(ex.name)}</b>${tem ? '<small>já está no treino</small>' : ''}</span>${tem ? '' : icon.plus(20)}</button></li>`; }).join('')}</ul></div>`);
}
function addSheet() {
  if (session.adding === 'cardio') return cardioSheet();
  if (session.creating) return sheetFrame('close-add', 'add-title', 'Criar exercício', '', createForm('Peito', 'Criar e adicionar'));
  const inList = new Set(session.items.map((it) => it.id));
  const groups = CATEGORIES.map(([name]) => [name, Object.keys(exercises).filter((id) => categoryOf(id) === name).sort(byName)]);
  return sheetFrame('close-add', 'add-title', 'Adicionar exercício', '',
    searchBox() + pickList(groups, 'do-add', (id) => ({ disabled: inList.has(id), meta: inList.has(id) ? 'já está no treino' : '' })));
}
// Filtra sem redesenhar a tela, para o teclado não fechar.
function filterList(text) {
  if (fsheet) fsheet.query = text; else session.addQuery = text;
  const words = searchWords();
  const typing = Boolean(plain(text));
  $app.querySelectorAll('.add-row').forEach((li) => { li.hidden = !words.every((w) => li.dataset.key.includes(w)); });
  $app.querySelectorAll('.add-group').forEach((g) => { g.hidden = (g.dataset.searchOnly !== undefined && !typing) || !g.querySelector('.add-row:not([hidden])'); });
  $app.querySelector('.add-none').hidden = Boolean($app.querySelector('.add-group:not([hidden])'));
}
function createExercise(form) {
  const name = form.name.value.trim();
  if (!name) return;
  const id = `meu-${Date.now().toString(36)}`;
  const weighted = form.weighted.checked;
  const def = { name, group: form.group.value, startLoad: weighted ? 10 : 0, increment: weighted ? 2.5 : 0, tip: '', youtubeId: '', custom: true };
  profile.customExercises = { ...(profile.customExercises || {}), [id]: def };
  exercises[id] = def;
  data.saveProfile(profile);
  if (fsheet) { fichaPick(id); return; }
  if (session.swapFor !== null) pickSwap(id); else addExercise(id);
  session.creating = false;
  render();
}
// Exercícios criados pela pessoa entram no catálogo. Vêm do perfil e, por segurança
// (outro aparelho, perfil antigo), também do que foi guardado no histórico e no treino em andamento.
function registerCustom() {
  const put = (id, def) => { if (def && !exercises[id]) exercises[id] = def; };
  Object.entries(profile.customExercises || {}).forEach(([id, def]) => put(id, def));
  data.readWorkouts().forEach((w) => [...(w.results || []), ...(w.missing || [])].forEach((r) => put(r.exerciseId || r.id, r.def)));
  data.loadSession()?.items?.forEach((it) => put(it.id, it.def));
  registerFichas(profile);
}

function addExercise(id, minutes = 15) {
  const timed = exercises[id].unit === 's';
  const rx = isCardio(id)
    ? { id, sets: 1, repMin: minutes, repMax: minutes, rest: 0 }
    : prescribe([{ id, sets: 3, fixed: timed ? 30 : undefined }], profile.goal || 'massa', session.level.id)[0];
  const item = { ...rx, added: true, def: exercises[id].custom ? exercises[id] : undefined };
  session.items.push(item);
  session.allSets.push(buildSets(item));
  session.status.push('pending');
  if (session.items.length === 1) { session.exIndex = 0; session.sets = session.allSets[0]; }
  session.adding = false;
  session.creating = false;
  session.addQuery = '';
}

function swapSheet(i) {
  const item = session.items[i];
  const ex = exercises[item.id];
  const original = item.swappedFrom || item.id;
  const category = categoryOf(item.id);
  if (session.creating) return sheetFrame('close-swap', 'swap-title', 'Criar exercício', '', createForm(category, 'Criar e trocar'));
  const inList = new Set(session.items.map((it) => it.id));
  const free = (id) => !inList.has(id) && !profile.unavailable?.[id];
  const similar = swapOptions(i).filter(free);
  const rest = Object.keys(exercises).filter((id) => free(id) && !similar.includes(id)).sort(byName);
  const groups = [['Parecidos', similar], [category ? `Outros de ${category.toLowerCase()}` : 'Outros', rest.filter((id) => categoryOf(id) === category)],
    ['Outros grupos', rest.filter((id) => categoryOf(id) !== category), true]];
  const note = (id) => {
    const alt = exercises[id];
    const load = profile.loads[id];
    return { meta: [alt.increment && load ? fmtLoad(load, alt) : '', id === original ? 'original' : '', lastSets(id) ? `última vez ${lastSets(id)}` : ''].filter(Boolean).join(' · ') };
  };
  const done = session.allSets[i].filter((x) => x.done).length;
  const sub = session.missingPick ? 'Escolha o substituto. Ele entra no lugar nos próximos treinos.'
    : done ? `${done > 1 ? `As ${done} séries feitas ficam` : 'A série feita fica'} em ${esc(ex.name)}` : `${esc(ex.name)} · ${fmtPlan(item, ex)}`;
  return sheetFrame('close-swap', 'swap-title', 'Trocar exercício', sub,
    searchBox() + pickList(groups, 'do-swap', note)
    + (session.missingPick || done ? '' : '<button type="button" class="btn btn--ghost swap-missing" data-action="mark-unavailable">Não tem na minha academia</button>'));
}
// Escolha feita na folha de troca. No modo "não tem na academia", guarda o substituto.
function pickSwap(newId) {
  const i = session.swapFor;
  if (session.missingPick) {
    const gone = session.items[i].id;
    profile.unavailable = { ...(profile.unavailable || {}), [gone]: true };
    profile.substitutes = { ...(profile.substitutes || {}), [gone]: newId };
    data.saveProfile(profile);
  }
  swapInto(i, newId);
}

// Fotos do exercício (posição inicial e final), alternando sozinhas.
function exPics(ex) {
  if (!ex.img) return '';
  return `<div class="pics" role="img" aria-label="Posição inicial e final: ${esc(ex.name)}"><img src="assets/ex/${ex.img}-0.webp" alt="" loading="lazy" width="420" height="280"><img class="pics__b" src="assets/ex/${ex.img}-1.webp" alt="" loading="lazy" width="420" height="280"></div>`;
}

// Vídeo e foto dividem o mesmo espaço, com abas. Guarda a última aba escolhida.
const MEDIA_KEY = 'treinitto-media';
const mediaPref = () => { try { return localStorage.getItem(MEDIA_KEY) === 'video' ? 'video' : 'foto'; } catch { return 'foto'; } };
function mediaBox(ex, videoHtml) {
  if (!ex.img) return videoHtml;
  const tab = mediaPref();
  const t = (id, label) => `<button type="button" role="tab" class="media__tab" data-action="media-tab" data-tab="${id}" aria-selected="${tab === id}">${label}</button>`;
  return `<div class="media" data-tab="${tab}">
    <div class="media__tabs" role="tablist" aria-label="Como ver o exercício">${t('video', `${icon.play(14)} Vídeo`)}${t('foto', 'Foto')}</div>
    <div class="media__panel media__panel--video">${videoHtml}</div>
    <div class="media__panel media__panel--foto">${exPics(ex)}</div>
  </div>`;
}

// Vídeo do YouTube sem a interface do YouTube: só a capa, play e pause.
function ytBox(ex) {
  const id = esc(ex.youtubeId);
  return `<div class="video yt" data-state="paused" style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)">
    <iframe src="https://www.youtube-nocookie.com/embed/${id}?enablejsapi=1&controls=0&rel=0&modestbranding=1&playsinline=1&disablekb=1&fs=0&iv_load_policy=3&origin=${encodeURIComponent(location.origin)}" title="Execução: ${esc(ex.name)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" tabindex="-1"></iframe>
    <button type="button" class="yt__btn" data-action="yt-toggle" aria-label="Tocar ou pausar o vídeo"><span class="yt__ico yt__ico--play">${icon.playLine(30)}</span><span class="yt__ico yt__ico--pause">${icon.pause(22)}</span></button>
  </div>`;
}
function ytCommand(box, func) {
  const f = box.querySelector('iframe');
  if (f?.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: '' }), '*');
}
// O player avisa quando toca/pausa; usamos isso para trocar o botão.
document.addEventListener('load', (e) => {
  if (e.target?.tagName === 'IFRAME' && e.target.closest?.('.yt')) e.target.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
}, true);
window.addEventListener('message', (e) => {
  if (!/youtube/.test(e.origin)) return;
  let d; try { d = JSON.parse(e.data); } catch { return; }
  const st = d.event === 'onStateChange' ? d.info : d.info?.playerState;
  if (st === undefined || st === null) return;
  const f = [...document.querySelectorAll('.yt iframe')].find((x) => x.contentWindow === e.source);
  if (f) {
    const box = f.closest('.yt');
    box.dataset.state = st === 1 || st === 3 ? 'playing' : 'paused';
    if (box.dataset.state === 'paused') delete box.dataset.shown;
    else if (!box.dataset.shown) requestAnimationFrame(() => { box.dataset.shown = '1'; });
  }
});

// Lista de exercícios do treino: aparece antes de começar e pelo botão de lista durante o treino.
function workoutList() {
  const s = session;
  const wk = workoutOf(s.lesson);
  const plan = s.items.filter((_, i) => s.status[i] !== 'skipped');
  const st = planStats(plan);
  const isDone = (i) => s.status[i] === 'done' || (s.started && s.status[i] === 'pending' && allSetsDone(i));
  const pending = s.status.filter((x, i) => x === 'pending' && !isDone(i)).length;
  const activeN = s.status.filter((x) => x !== 'skipped').length || 1;
  const listPct = Math.round((s.status.filter((x, i) => isDone(i)).length / activeN) * 100);

  const rows = s.items.map((item, i) => {
    const ex = exercises[item.id];
    const state = isDone(i) ? 'done' : s.status[i];
    const isCurrent = s.started && i === s.exIndex && state === 'pending';
    const doneSets = s.allSets[i].filter((x) => x.done).length;
    const loadTxt = ex.increment && !isNewLoad(item.id) ? fmtLoad(s.allSets[i][0].load, ex) : '';
    const status = state === 'skipped' ? 'pulado' : state === 'pending' && doneSets ? `${doneSets} de ${s.allSets[i].length} séries` : isCurrent ? 'agora' : '';
    const meta = [fmtPlan(item, ex), loadTxt, item.swappedFrom ? 'trocado' : '', status].filter(Boolean).join(' · ');
    const canSwap = state === 'pending' && !allSetsDone(i);
    const swipe = state === 'pending' ? (canSwap ? 'both' : 'skip') : state === 'skipped' || item.added ? 'skip' : 'none';
    // Com o treino em andamento, a linha abre o exercício; antes de começar (ou já feito), abre os detalhes.
    const open = state === 'skipped' || (s.started && state !== 'done') ? 'go-exercise' : 'open-detail';
    const photo = ex.img ? `<img class="ex-row__photo" src="assets/ex/${ex.img}-0.webp" alt="" loading="lazy" width="56" height="56">` : `<span class="ex-row__photo">${muscle(wk.ico, 28)}</span>`;
    const check = state === 'done'
      ? `<button type="button" class="ex-row__check ex-row__check--on" data-action="undo-ex-done" data-i="${i}" aria-label="Desfazer ${esc(ex.name)}"><span>${icon.check(18)}</span></button>`
      : state === 'pending' ? `<button type="button" class="ex-row__check" data-action="mark-ex-done" data-i="${i}" aria-label="Já fiz ${esc(ex.name)}: marcar como feito"><span>${icon.check(18)}</span></button>`
      : '<span class="ex-row__check"></span>';
    return `<li class="wl__row" data-swipe="${swipe}" data-i="${i}">
      <span class="wl__bg wl__bg--skip ${item.added ? 'wl__bg--remove' : ''}" aria-hidden="true">${item.added ? `${icon.close(18)} Remover` : state === 'skipped' ? `${icon.undo(20)} Incluir` : `${icon.close(18)} Pular`}</span>
      <span class="wl__bg wl__bg--swap" aria-hidden="true">${icon.swap(20)} Trocar</span>
      <div class="wl__item ex-row ex-row--${state} ${isCurrent ? 'ex-row--current' : ''}">
        <button type="button" class="ex-row__main" data-action="${open}" data-i="${i}">${photo}<span class="ex-row__text"><b>${esc(ex.name)}</b><small>${meta}</small></span></button>
        ${check}
      </div>
    </li>`;
  }).join('');

  // Não vai dar para fazer: pula só este treino da semana. Se já pulou, dá para desfazer.
  const { id: lid, free, unit } = s.lesson;
  const jaPulou = (profile.skippedLessons || []).includes(lid) && !profile.completedLessons.includes(lid);
  const pular = free || anySetDone() || profile.completedLessons.includes(lid) ? ''
    : !jaPulou ? `<button type="button" class="btn btn--ghost" data-action="skip-lesson">${icon.close(20)} Pular este treino</button>`
      : unit === currentUnitN() ? `<button type="button" class="btn btn--ghost" data-action="unskip-lesson">${icon.undo(20)} Não pular mais</button>` : '';

  let footer;
  if (!s.items.length) footer = '';
  else if (!s.started) {
    footer = `<button type="button" class="btn btn--primary" data-action="start-workout" ${pending ? '' : 'disabled'}>${pending ? `${icon.playLine(22)} Começar` : 'Inclua 1 exercício'}</button>
      ${pending ? `<button type="button" class="btn btn--ghost" data-action="mark-all-done">${icon.check(20)} Já fiz o treino todo</button>` : ''}
      ${pular}`;
  } else {
    const canGoOn = (s.status[s.exIndex] === 'pending' && !allSetsDone(s.exIndex)) || nextPending(s.exIndex) !== -1;
    footer = `${canGoOn ? `<button type="button" class="btn btn--primary" data-action="back-to-workout">${icon.playLine(22)} Continuar</button>` : ''}
      ${anySetDone() ? `<button type="button" class="btn ${canGoOn ? 'btn--ghost' : 'btn--primary'}" data-action="finish-now">${icon.flag(20)} ${canGoOn ? 'Finalizar agora' : 'Finalizar treino'}</button>` : ''}
      <details class="more"><summary>Mais opções ${icon.down(16)}</summary>
        ${pending ? `<button type="button" class="btn btn--ghost" data-action="mark-all-done">${icon.check(20)} Já fiz o treino todo</button>` : ''}
        ${pular}
        <button type="button" class="btn btn--ghost btn--danger" data-action="quit">${icon.close(18)} Descartar treino</button>
      </details>`;
  }

  return `
  <section class="screen">
    <div class="topbar">
      <button type="button" class="icon-btn" data-action="leave" aria-label="Voltar ao início${s.started ? ' (o treino fica salvo)' : ''}">${s.started ? icon.back(24) : icon.close(24)}</button>
      <div class="progress" role="progressbar" aria-label="Progresso do treino" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${listPct}"><div class="progress__bar" style="width:${listPct}%"></div></div>
      ${s.started ? `<span class="xp-pill">${icon.bolt(18)}+${s.xp}</span>` : '<span></span>'}
    </div>
    <div>
      <h1 class="display exercise__title">${esc(lessonTitle(s.lesson))}</h1>
      <p class="ex-summary">${s.reopen ? 'Treino já feito · ' : ''}${plan.length} ${plan.length === 1 ? 'exercício' : 'exercícios'} · ${st.minutes} min · ${esc(s.level.name)}</p>
    </div>
    ${s.deload ? `<p class="notice notice--deload" role="status">${icon.weight(18)} <b>Semana leve:</b> cargas com 15% a menos para recuperar. Suas cargas normais voltam na próxima semana.</p>` : ''}
    <ol class="wl">
      ${!s.started && !s.reopen ? `<li class="ex-row ex-row--warm"><span class="ex-row__main"><span class="ex-row__photo">${icon.bike(26)}</span><span class="ex-row__text"><b>Aquecimento</b><small>5 min de bike ou esteira</small></span></span></li>` : ''}
      ${rows}
    </ol>
    <div class="add-duo">
      <button type="button" class="set-add" data-action="open-add" aria-label="Adicionar exercício">${icon.plus(18)} Exercício</button>
      <button type="button" class="set-add" data-action="open-cardio" aria-label="Adicionar cardio">${icon.plus(18)} Cardio</button>
    </div>
    <div class="spacer"></div>
    ${footer}
  </section>`;
}

// Folha que abre ao tocar num círculo: escolha entre Leve, Normal e Puxado.
let helpOpen = false;
let lastOpener = null;       // botão que abriu a janela: o foco volta para ele ao fechar
let sheetWasOpen = false;
// Compartilhar treino: a foto do treino (ou só o Treinitto) com os números por cima.
const podeEnviar = () => { try { return Boolean(navigator.canShare?.({ files: [new File([new Blob(['x'])], 'a.jpg', { type: 'image/jpeg' })] })); } catch { return false; } };
function shareSheet() {
  const s = share, estilo = s.foto ? s.estilo : 'so';
  return `<div class="sheet-backdrop" data-action="close-share"></div>
  <div class="sheet sheet--share" role="dialog" aria-modal="true" aria-labelledby="share-title" tabindex="-1">
    <div class="sheet__head"><h2 class="display sheet__title" id="share-title">Compartilhar treino</h2>
      <button type="button" class="icon-btn" data-action="close-share" aria-label="Fechar">${icon.close(24)}</button></div>
    <div class="share__img"><img src="${s.url}" width="1080" height="${ALTURA[s.formato]}" alt="${esc(s.alt)}"></div>
    <div class="share__fmt" role="group" aria-label="Formato">${[['post', 'Post'], ['story', 'Story']].map(([id, n]) => `<button type="button" data-action="share-set" data-formato="${id}" aria-pressed="${id === s.formato}">${n}</button>`).join('')}</div>
    ${s.foto ? `<div class="share__est" role="group" aria-label="Estilo">${ESTILOS.map(([id, n]) => `<button type="button" data-action="share-set" data-estilo="${id}" aria-pressed="${id === estilo}"><img src="${s.minis[id]}" width="216" height="270" alt="">${n}</button>`).join('')}</div>`
      : fotos.disponivel() ? fotoInput(s.key, 'Adicionar foto ao treino', 'btn btn--ghost') : ''}
    <button type="button" class="btn btn--primary" data-action="send-share">${icon.download(20)} ${podeEnviar() ? 'Baixar ou enviar' : 'Baixar imagem'}</button>
  </div>`;
}
function closeShare() { if (share) URL.revokeObjectURL(share.url); share = null; }
async function shareArt(s) {
  const canvas = await arte(s.dados, { estilo: s.foto ? s.estilo : 'so', formato: s.formato, foto: s.foto });
  const file = new File([await blobDe(canvas)], `treinitto-${s.dados.date}-${s.formato}.jpg`, { type: 'image/jpeg' });
  return { file, url: URL.createObjectURL(file) };
}
async function openShare(w, formato = 'post') {
  const tela = location.hash, key = data.entryKey(w), older = (history || []).slice((history || []).indexOf(w) + 1);
  const records = (w.results || []).filter((r) => isNewRecord(r, older)).map((r) => ({ name: exercises[r.exerciseId].name, load: fmtLoad(bestLoadOf(r), exercises[r.exerciseId]) }));
  const dados = { avatar: myAvatar(), title: w.title || 'Treino', date: w.date, minutes: w.minutes, sets: setCount(w.results || []), streak: (history || [])[0] === w && w.date === profile.lastWorkoutDate ? profile.streak : 0, records };
  const src = await fotos.abre(key).catch(() => null), foto = src ? await fotos.carrega(src).catch(() => null) : null;
  const s = { key, dados, foto, formato, estilo: 'baixo', minis: {}, alt: `${dados.title}: ${dados.sets} ${dados.sets === 1 ? 'série' : 'séries'}${dados.minutes ? `, ${dados.minutes} min` : ''}` };
  if (foto) for (const [id] of ESTILOS) s.minis[id] = (await arte(dados, { estilo: id, foto, escala: .2 })).toDataURL('image/jpeg', .8);
  Object.assign(s, await shareArt(s));
  if (location.hash !== tela) { URL.revokeObjectURL(s.url); return; }   // mudou de tela enquanto preparava
  closeShare();
  share = s;
  render();
}

// Foto do treino: espaço para adicionar ou a foto com o botão de trocar.
const decodeKey = (x) => { try { return decodeURIComponent(x); } catch { return x; } };
const workoutByKey = (key) => (history || []).find((w) => String(data.entryKey(w)) === String(key));
const fotoInput = (key, texto, cls) => `<label class="${cls} foto-in">${icon.camera(cls === 'foto-vaga' ? 28 : 20)}<span>${texto}</span><input type="file" accept="image/*" data-change="foto" data-key="${esc(key)}" aria-label="${texto}"></label>`;
function fotoBox(key) {
  if (!fotos.disponivel()) return '';
  const mini = fotos.mini(key);
  return mini ? `<div class="foto"><img src="${mini}" data-foto="${esc(key)}" width="800" height="600" alt="Foto do treino">${fotoInput(key, 'Trocar', 'foto__troca')}</div>` : fotoInput(key, 'Adicionar foto', 'foto-vaga');
}
// Abre com a miniatura e troca pela foto grande assim que ela sai do aparelho.
function fillFotos() {
  $app.querySelectorAll('img[data-foto]').forEach((el) => fotos.abre(el.dataset.foto).then((src) => { if (src && el.isConnected) el.src = src; }).catch(() => {}));
}
function workoutPage(w, back) {
  const key = data.entryKey(w), at = String(key), i = history.indexOf(w), v = Math.round(liftedKg(w.results || [])), n = setCount(w.results || []);
  const nums = [w.minutes && [w.minutes, w.minutes === 1 ? 'minuto' : 'minutos'], n && [n, n === 1 ? 'série' : 'séries'], v && [fmtNum(v), 'kg']].filter(Boolean);
  const level = levels.find((l) => l.id === w.level)?.name;
  const falta = (w.missing || []).filter((it) => exercises[it.id] && !(w.results || []).some((r) => r.exerciseId === it.id)).map((it) => esc(exercises[it.id].name)).join(' · ');
  const dia = new Date(`${w.date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<section class="screen screen--nav">
    <div class="topbar">
      <a class="icon-btn" href="${back}" aria-label="Voltar">${icon.back(24)}</a>
      <h1 class="topbar__title">${esc(w.title || 'Treino')}</h1>
      <span style="width:44px"></span>
    </div>
    <p class="wk__dia">${dia[0].toUpperCase()}${dia.slice(1)}${level ? ` · ${esc(level)}` : ''}</p>
    ${fixing === at ? fixForm(w, i) : `${fotoBox(key)}
    ${nums.length ? `<div class="wk__nums">${nums.map(([a, b]) => `<p><b>${a}</b><span>${b}</span></p>`).join('')}</div>` : ''}
    <ul class="hist__ex">${(w.results || []).map((r) => { const ex = exercises[r.exerciseId]; return `<li><span>${esc(ex?.name || r.exerciseId)}</span><span>${esc(fmtSets(r.sets, ex))}${r.up ? ' ↑' : ''}</span></li>`; }).join('') || '<li><span>Sem séries registradas</span></li>'}</ul>
    ${falta ? `<p class="missing">Não feito: ${falta}</p>` : ''}
    <button type="button" class="btn btn--primary" data-action="open-share" data-key="${esc(at)}">${icon.camera(20)} Compartilhar treino</button>
    <div class="hist__actions">
      ${back === '#/trilha' && findLesson(w.lessonId) ? `<button type="button" class="pill-btn" data-action="more-lesson" data-id="${esc(w.lessonId)}">Continuar ou refazer</button>` : ''}
      ${w.results?.length ? `<button type="button" class="pill-btn" data-action="fix-workout" data-at="${esc(at)}">Corrigir</button>` : ''}
      ${fotos.mini(key) ? `<button type="button" class="pill-btn" data-action="remove-foto" data-key="${esc(at)}">Tirar a foto</button>` : ''}
      <button type="button" class="pill-btn" data-action="delete-workout" data-i="${i}">Apagar este treino</button>
    </div>`}
    <div class="spacer"></div>
    ${bottomNav(back.split('/')[1])}
  </section>${share ? shareSheet() : ''}`;
}
const comFoto = () => { const tem = new Set(fotos.lista()); return (history || []).filter((w) => tem.has(String(data.entryKey(w)))); };
function galeriaBody() {
  const list = comFoto();
  if (!list.length) return `<div class="mascot-row">${mascot(84)}<p class="bubble">Nenhuma foto ainda. Abra um treino, mesmo antigo, e adicione a primeira!</p></div><a class="btn btn--primary" href="#/treinos/historico">Ver meus treinos</a>`;
  const ano = today().slice(0, 4), meses = {};
  list.forEach((w) => (meses[w.date.slice(0, 7)] = meses[w.date.slice(0, 7)] || []).push(w));
  return Object.keys(meses).sort().reverse().map((m) => {
    const nome = new Date(`${m}-15T12:00:00`).toLocaleDateString('pt-BR', { month: 'long' });
    return `<h2 class="section-title">${nome[0].toUpperCase()}${nome.slice(1)}${m.startsWith(ano) ? '' : ` de ${m.slice(0, 4)}`}</h2>
    <ul class="gal">${meses[m].map((w) => `<li><a href="#/perfil/galeria/${encodeURIComponent(data.entryKey(w))}" aria-label="${esc(w.title || 'Treino')}, ${fmtDate(w.date)}"><img src="${fotos.mini(data.entryKey(w))}" width="320" height="320" alt=""></a></li>`).join('')}</ul>`;
  }).join('');
}
function helpSheet() {
  return `<div class="sheet-backdrop" data-action="close-help"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="help-title" tabindex="-1">
    <div class="sheet__head"><h2 class="display sheet__title" id="help-title">Como usar</h2>
      <button type="button" class="icon-btn" data-action="close-help" aria-label="Fechar">${icon.close(24)}</button></div>
    <ul class="plain-list help-list">
      <li><b>Trilha:</b> toque no treino e escolha o nível. Pode fazer fora de ordem.</li>
      <li><b>✓ na lista:</b> já fez o exercício? Toque no ✓, sem precisar começar. Toque na linha para ver o exercício.</li>
      <li><b>Trocar ou pular:</b> no próprio exercício, a qualquer momento.</li>
      <li><b>Voltar:</b> arraste a tela para a direita (na lista de exercícios, a partir da borda).</li>
      <li><b>Arrastar a linha para a direita:</b> pula o exercício. <b>Para a esquerda:</b> troca por um parecido.</li>
      <li><b>Descansar:</b> toque no botão de descanso, ou ligue o descanso automático em Ajustes.</li>
      <li><b>Fechar a semana:</b> não vai fazer todos os treinos? Feche a semana e a próxima abre.</li>
      <li><b>Não tem na academia?</b> Na troca, toque em "Não tem na minha academia" e escolha o substituto.</li>
      <li><b>Recordes e gráficos:</b> na aba Treinos.</li>
      <li><b>Nuvem:</b> entre na sua conta em Perfil → Ajustes para não perder nada e usar em outro aparelho.</li>
    </ul>
    <button type="button" class="btn btn--primary" data-action="close-help">Entendi</button>
  </div>`;
}

// ---------- Avisos que abrem na trilha (um por vez) ----------
let staleHidden = false;     // "Agora não": volta na próxima vez que abrir o app
let weekHidden = false;      // fechou sem responder
let weekAsked = false;       // aberto pelo link "Fechar semana"

// Domingo mais recente (hoje, se for domingo).
const lastSunday = () => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); return d.toLocaleDateString('sv-SE'); };
// Treinos feitos e faltando na semana atual da trilha.
function weekState() {
  const passed = passedSet();
  const lessons = unitN(currentUnitN()).lessons;
  return {
    total: lessons.length,
    done: lessons.filter((l) => profile.completedLessons.includes(l.id)).map((l) => l.id),
    missing: lessons.filter((l) => !passed.has(l.id)).map((l) => l.id)
  };
}
const canCloseWeek = () => { const w = weekState(); return w.done.length > 0 && w.missing.length > 0; };
// Pergunta no domingo (ou na próxima vez que abrir), até a pessoa responder.
function weekDue() {
  const sunday = lastSunday();
  if (weekHidden || (profile.weekAsked || '') >= sunday || !canCloseWeek()) return false;
  const { done } = weekState();
  return data.readWorkouts().some((w) => done.includes(w.lessonId) && w.date <= sunday);
}
function currentPopup() {
  if (!staleHidden && session?.staleDate && session.started && !session.expired && anySetDone()) return 'stale';
  if (canCloseWeek() && (weekAsked || weekDue())) return 'week';
  // Quem já usava o app antes desta pergunta: aparece ao abrir, até responder ("Agora não" volta em 3 dias).
  if (profile.goal && !temMedida() && !(profile.medidaDepois && daysBetween(profile.medidaDepois, today()) < 3)) return 'medida';
  return null;
}
let medida = null;           // resposta ainda não salva: { kg, nivel }
function medidaForm() {
  medida ||= { kg: lastWeight()?.kg ?? 70, nivel: profile.nivelTreino || null };
  return `<div class="cardio-min medida">
      <button type="button" data-action="medida-kg" data-d="-1" aria-label="1 kg a menos">−</button>
      <label><input type="text" inputmode="decimal" id="medida-kg" maxlength="5" value="${typedNum(medida.kg)}" aria-label="Seu peso em kg"><span>kg</span></label>
      <button type="button" data-action="medida-kg" data-d="1" aria-label="1 kg a mais">+</button>
    </div>
    <h2 class="section-title" id="medida-nivel">Há quanto tempo treina?</h2>
    <div class="options" role="radiogroup" aria-labelledby="medida-nivel">
      ${NIVEIS.map(([id, t, d]) => `<button type="button" class="option" role="radio" aria-checked="${medida.nivel === id}" data-action="medida-nivel" data-id="${id}">
        <span class="option__text"><span class="option__title">${t}</span><span class="option__desc">${d}</span></span>
        <span class="option__dot">${medida.nivel === id ? icon.check(14) : ''}</span></button>`).join('')}
    </div>`;
}
function popupSheet() {
  const kind = currentPopup();
  if (!kind) return '';
  if (kind === 'medida') return `<div class="sheet-backdrop" data-action="close-popup"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="ask-title" tabindex="-1">
    <div><h2 class="display sheet__title" id="ask-title">Quanto você pesa?</h2>
    <p class="muted">Para sugerir a carga dos exercícios que você ainda não fez.</p></div>
    ${medidaForm()}
    <button type="button" class="btn btn--primary" data-action="save-medida"${medida.nivel ? '' : ' disabled'}>Salvar</button>
    <button type="button" class="btn btn--ghost" data-action="skip-medida">Agora não</button>
  </div>`;
  let title, text, main, no;
  if (kind === 'stale') {
    const n = session.allSets.filter((sets) => sets.some((x) => x.done)).length;
    title = `${esc(lessonTitle(session.lesson))} ficou aberto`;
    text = `${fmtDate(session.staleDate)} · ${n} de ${session.items.length} exercícios feitos`;
    main = '<button type="button" class="btn btn--primary" data-action="save-stale">Salvar treino</button>';
    no = '<button type="button" class="btn btn--ghost" data-action="close-popup">Agora não</button>';
  } else {
    const w = weekState();
    title = 'Fechar a semana?';
    text = `${w.done.length} de ${w.total} feitos. ${w.missing.length > 1 ? `Os outros ${w.missing.length} ficam como pulados` : 'O que falta fica como pulado'}.`;
    main = '<button type="button" class="btn btn--primary" data-action="close-week">Fechar a semana</button>';
    no = '<button type="button" class="btn btn--ghost" data-action="week-no">Ainda não</button>';
  }
  return `<div class="sheet-backdrop" data-action="close-popup"></div>
  <div class="sheet sheet--ask" role="dialog" aria-modal="true" aria-labelledby="ask-title" tabindex="-1">
    <h2 class="display sheet__title" id="ask-title">${title}</h2>
    <p class="muted">${text}</p>
    ${main}
    ${no}
  </div>`;
}

// ---------- Treinitto reage ----------
let closedWeek = null;       // semana que acabou de ser fechada (some ao reabrir o app)
function moment() {
  const say = (anim, text) => `<div class="moment" role="status">${mascot(84, myAvatar(), { anim })}<p class="bubble">${text}</p></div>`;
  if (closedWeek) return say('acena', `Semana ${closedWeek} fechada. A próxima já está aberta.`);
  const last = profile.lastWorkoutDate;
  if (!last || session?.started || missedDays(last, today(), trainingDays()) < 2) return '';
  return say('sono', `Faz ${daysBetween(last, today())} dias desde o último treino. Bora voltar?`);
}

function levelSheet(lessonId) {
  const lesson = findLesson(lessonId);
  if (!lesson) return '';
  const wk = workoutOf(lesson);
  const unit = unitN(lesson.unit);
  const bars = (n) => `<span class="level__bars" aria-hidden="true">${[1, 2, 3].map((b) => `<i class="${b <= n ? 'on' : ''}"></i>`).join('')}</span>`;

  const rx = GOAL_RX[profile.goal] || GOAL_RX.massa;
  const cards = levels.map((lv, i) => {
    const plan = planFor(lesson, lv.id);
    const st = planStats(plan);
    return `<li><a class="level level--${lv.id}" href="#/treino/${lesson.id}/${lv.id}">
      <span class="level__head">${bars(i + 1)}<span class="level__name">${lv.name}</span><span class="level__time">${icon.timer(16)}${st.minutes}′</span></span>
      <span class="level__meta"><span class="tag" aria-label="${st.exercises} exercícios">${icon.dumbbell(14)}${st.exercises}</span><span class="tag" aria-label="${st.sets} séries">${icon.layers(14)}${st.sets}</span><span class="tag" aria-label="Repetições ${rx.compound.reps.join(' a ')}">${icon.repeat(14)}${rx.compound.reps.join('–')}</span></span>
    </a></li>`;
  }).join('');

  const left = missingFrom(lessonId);
  const redo = lastEntry(lessonId) ? `${left ? `<button type="button" class="btn btn--primary" data-action="reopen" data-id="${lesson.id}">${icon.playLine(20)} Fazer o que faltou</button>
    <p class="missing">${left.items.map((it) => esc(exercises[it.id].name)).join(' · ')}</p>` : ''}
    <button type="button" class="set-add" data-action="reopen" data-id="${lesson.id}" data-add="1">${icon.plus(18)} Adicionar exercício</button>
    ${wk.fixed ? '' : '<h3 class="section-title">Refazer o treino</h3>'}` : '';

  return `
  <div class="sheet-backdrop" data-action="close-picker"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
    <div class="sheet__head">
      <div>
        <span class="eyebrow">${esc(unit.eyebrow.split(' · ')[0])}</span>
        <h2 class="display sheet__title" id="sheet-title">${esc(lessonTitle(lesson))}</h2>
      </div>
      <button type="button" class="icon-btn" data-action="close-picker" aria-label="Fechar">${icon.close(24)}</button>
    </div>
    ${redo}
    ${wk.fixed ? `<a class="btn btn--ghost" href="#/treino/${lesson.id}/normal">Refazer do começo</a>` : `<ul class="levels">${cards}</ul>`}
  </div>`;
}

// ---------- Fichas ----------
// #/fichas · #/fichas/montar · #/fichas/<ficha> · #/fichas/<ficha>/<treino>   (ficha = "app", "evo" ou id próprio)
let fsheet = null;   // uma folha por vez: { type, id?, query?, choice?, creating? }
let buildForm = { days: 0, time: 45, level: 'iniciante', focus: 'nenhum', avoid: [] };

const BUILT_IN = { app: 'Ficha do app', evo: 'Treino da academia' };
const fichaInUse = () => (activeFicha(profile) && usableTrainings(activeFicha(profile)).length ? profile.ficha : profile.plan === 'evo' ? 'evo' : 'app');
const fichaName = () => BUILT_IN[fichaInUse()] || activeFicha(profile).name;
const ownFicha = (fid) => (profile.fichas?.[fid]?.deleted ? null : profile.fichas?.[fid] || null);
// Treinos de uma ficha: [chave do treino, treino próprio ou null]
const trainingsOf = (fid) => (BUILT_IN[fid]
  ? [...new Set(SPLITS[builtInSplit(fid)].seq.map(([, key]) => key))].map((key) => [key, null])
  : liveTrainings(ownFicha(fid)).map((t) => [workoutKey(t), t]));
const exCount = (n) => `${n} exercício${n === 1 ? '' : 's'}`;
const trainingCount = (n) => `${n} treino${n === 1 ? '' : 's'}`;

const fichaRow = (inner, sub, end) => `<span class="set-row__title">${inner}${sub ? `<small>${sub}</small>` : ''}</span>${end}`;
const addRow = (action, label) => `<li><button type="button" class="set-row set-row--add" data-action="${action}">${icon.plus(20)}<span class="set-row__title">${label}</span></button></li>`;
const actRow = (action, label, cls = '') => `<li><button type="button" class="set-row ${cls}" data-action="${action}"><span class="set-row__title">${label}</span></button></li>`;
const fichaScreen = (back, title, body) => `<section class="screen screen--set screen--nav">
  <div class="topbar"><a class="icon-btn" href="${back}" aria-label="Voltar">${icon.back(24)}</a><h1 class="topbar__title">${title}</h1><span></span></div>
  ${body}<div class="spacer"></div>${bottomNav('treinos')}</section>`;

function fichasView() {
  const { param, extra } = parseRoute();
  if (param === 'montar') return buildView();
  const fid = param && (BUILT_IN[param] || ownFicha(param)) ? param : null;
  if (!fid) return fichaListView();
  const training = extra ? trainingsOf(fid).find(([key]) => key === extra) : null;
  return training ? trainingView(fid, ...training) : fichaDetailView(fid);
}

function fichaListView() {
  const inUse = fichaInUse();
  const row = (fid, name, n) => `<li><a class="set-row" href="#/fichas/${fid}">${fichaRow(esc(name), trainingCount(n), `${fid === inUse ? '<span class="set-row__value set-row__value--go">Em uso</span>' : ''}${setChev()}`)}</a></li>`;
  return fichaScreen('#/treinos', 'Minhas fichas', `
    <ul class="set-group">
      ${Object.entries(BUILT_IN).map(([fid, name]) => row(fid, name, trainingsOf(fid).length)).join('')}
      ${liveFichas(profile).map((f) => row(f.id, f.name, liveTrainings(f).length)).join('')}
    </ul>
    <ul class="set-group">
      ${addRow('ficha-new', 'Nova ficha')}
      <li><a class="set-row set-row--add" href="#/fichas/montar">${icon.bolt(20)}<span class="set-row__title">Montar para mim</span>${setChev()}</a></li>
    </ul>`);
}

function fichaDetailView(fid) {
  const own = ownFicha(fid);
  const list = trainingsOf(fid);
  const inUse = fichaInUse() === fid;
  const canUse = !own || usableTrainings(own).length > 0;
  const rows = list.map(([key]) => `<li><a class="set-row" href="#/fichas/${fid}/${key}">${fichaRow(esc(trainingName(key)), exCount(planOf(key, 'normal').length), setChev())}</a></li>`).join('');
  return fichaScreen('#/fichas', esc(own ? own.name : BUILT_IN[fid]), `
    ${list.length || own ? `<ul class="set-group">${rows}${own ? addRow('training-new', 'Adicionar treino') : ''}</ul>` : ''}
    ${inUse ? '<p class="set-note ficha-on">Ficha em uso</p>' : `<button type="button" class="btn btn--primary" data-action="ficha-use"${canUse ? '' : ' disabled'}>Usar esta ficha</button>`}
    ${own ? `<ul class="set-group">${actRow('ficha-rename', 'Renomear')}${actRow('ficha-delete', 'Excluir ficha', 'set-row--danger')}</ul>` : ''}`);
}

function trainingView(fid, key, own) {
  const plan = planOf(key, 'normal');
  const rows = plan.map((it) => {
    const ex = exercises[it.id];
    const photo = ex.img ? `<img class="ex-row__photo" src="assets/ex/${ex.img}-0.webp" alt="" width="56" height="56">` : `<span class="ex-row__photo">${icon.dumbbell(24)}</span>`;
    return `<li><button type="button" class="set-row" data-action="ficha-ex" data-id="${it.id}">${photo}${fichaRow(esc(ex.name), fmtPlan(it, ex), setChev())}</button></li>`;
  }).join('');
  const edited = !own && isEdited(profile.edits?.[key]);
  return fichaScreen(`#/fichas/${fid}`, esc(trainingName(key)), `
    <ul class="set-group">${rows}${addRow('ficha-add', 'Adicionar exercício')}</ul>
    ${plan.length ? '<button type="button" class="btn btn--primary" data-action="training-today">Treinar hoje</button>' : ''}
    <ul class="set-group">${actRow('training-rename', 'Renomear')}
      ${edited ? actRow('training-reset', 'Voltar ao original') : ''}
      ${own ? actRow('training-delete', 'Excluir treino', 'set-row--danger') : ''}</ul>`);
}

function buildView() {
  buildForm.days ||= Math.min(5, Math.max(2, trainingDays().length));
  const seg = (field, label) => `<div class="set-block"><h2 class="set-block__title" id="b-${field}">${label}</h2>
    <div class="chips" role="radiogroup" aria-labelledby="b-${field}">${BUILD[field].map(([v, n]) => `<button type="button" class="chip" role="radio" aria-checked="${buildForm[field] === v}" data-action="build-set" data-i="${field}" data-id="${v}">${n}</button>`).join('')}</div></div>`;
  return fichaScreen('#/fichas', 'Montar para mim', `
    ${seg('days', 'Treinos por semana')}
    ${seg('time', 'Tempo por treino')}
    ${seg('level', 'Experiência')}
    ${seg('focus', 'Foco')}
    <div class="set-block"><h2 class="set-block__title" id="b-avoid">Poupar</h2>
      <div class="chips" role="group" aria-labelledby="b-avoid">${BUILD.avoid.map(([v, n]) => `<button type="button" class="chip" aria-pressed="${buildForm.avoid.includes(v)}" data-action="build-avoid" data-id="${v}">${n}</button>`).join('')}</div>
      ${buildForm.avoid.length ? '<p class="set-note">Se há dor ou lesão, confirme os exercícios com um profissional.</p>' : ''}</div>
    <button type="button" class="btn btn--primary" data-action="build-go">Montar ficha</button>`);
}

function fichaSheet() {
  if (!fsheet) return '';
  const { param: fid, extra: key } = parseRoute();
  const nameForm = (title, value, button, more = '') => sheetShell(title, `
    <input class="set-input" id="ficha-name" type="text" maxlength="30" value="${esc(value)}" aria-label="Nome" autocomplete="off">
    ${more}<button type="button" class="btn btn--primary" data-action="ficha-save-name">${button}</button>`);
  if (fsheet.type === 'new') {
    const options = [['', 'Em branco'], ...[...Object.entries(BUILT_IN), ...liveFichas(profile).map((f) => [f.id, f.name])].map(([id, n]) => [id, `Cópia de ${n}`])];
    return nameForm('Nova ficha', fsheet.name ?? 'Meu treino', 'Criar ficha', `<h3 class="set-block__title">Começar com</h3>
      <ul class="set-group" role="radiogroup">${options.map(([id, n]) => `<li><button type="button" class="set-row" role="radio" aria-checked="${(fsheet.choice || '') === id}" data-action="ficha-copy" data-id="${id}">
        <span class="set-row__title">${esc(n)}</span><span class="set-row__check" aria-hidden="true">${(fsheet.choice || '') === id ? icon.check(24) : ''}</span></button></li>`).join('')}</ul>`);
  }
  if (fsheet.type === 'rename-ficha') return nameForm('Nome da ficha', ownFicha(fid).name, 'Salvar');
  if (fsheet.type === 'new-training') return nameForm('Novo treino', `Treino ${String.fromCharCode(65 + liveTrainings(ownFicha(fid)).length)}`, 'Criar treino');
  if (fsheet.type === 'rename-training') return nameForm('Nome do treino', trainingName(key), 'Salvar');
  if (fsheet.type === 'ex') {
    const ex = exercises[fsheet.id];
    const only = planOf(key, 'normal').length <= 1;
    return sheetShell(esc(ex.name), `<ul class="set-group">${actRow('ficha-swap', 'Trocar exercício')}${only ? '' : actRow('ficha-remove', 'Tirar da ficha', 'set-row--danger')}</ul>`);
  }
  // Escolher exercício (adicionar ou trocar)
  const swapping = fsheet.type === 'swap';
  const title = swapping ? 'Trocar exercício' : 'Adicionar exercício';
  if (fsheet.creating) return sheetFrame('close-ficha-sheet', 'ficha-title', 'Criar exercício', '', createForm(swapping ? categoryOf(fsheet.id) : 'Peito', swapping ? 'Criar e trocar' : 'Criar e adicionar'));
  const inList = new Set(planOf(key, 'normal').map((it) => it.id));
  const similar = swapping ? (alternatives[fsheet.id] || []).filter((id) => exercises[id] && !inList.has(id)) : [];
  const groups = [...(similar.length ? [['Parecidos', similar]] : []),
    ...CATEGORIES.map(([name]) => [name, Object.keys(exercises).filter((id) => categoryOf(id) === name && !similar.includes(id)).sort(byName)])];
  return sheetFrame('close-ficha-sheet', 'ficha-title', title, swapping ? esc(exercises[fsheet.id].name) : '',
    searchBox() + pickList(groups, 'ficha-pick', (id) => ({ disabled: inList.has(id), meta: inList.has(id) ? 'já está no treino' : '' })));
}
const sheetShell = (title, body) => `
  <div class="sheet-backdrop" data-action="close-ficha-sheet"></div>
  <div class="sheet sheet--set" role="dialog" aria-modal="true" aria-labelledby="ficha-title" tabindex="-1">
    <div class="sheet__head"><h2 class="display sheet__title" id="ficha-title">${title}</h2>
      <button type="button" class="icon-btn" data-action="close-ficha-sheet" aria-label="Fechar">${icon.close(24)}</button></div>
    ${body}</div>`;

// Semana atual fica presa antes de mudar os treinos da ficha em uso, para a trilha não voltar atrás.
function pinWeek() {
  const cur = currentUnitN();
  const last = profile.splits?.at(-1);
  if (last && last.from < cur) profile.splits.push({ from: cur, split: last.split });
}
// Muda a ficha, atualiza o catálogo e a trilha, salva e redesenha.
function changeFicha(fn) {
  pinWeek();
  fn();
  registerFichas(profile);
  ensureSplit();
  fsheet = null;
  data.saveProfile(profile);
  render();
}
// A ficha em uso não pode ficar sem nenhum treino com exercício.
const lastUsable = (fid, key) => fichaInUse() === fid && !BUILT_IN[fid]
  && usableTrainings(ownFicha(fid)).every((t) => workoutKey(t) === key);

// Itens de um treino de outra ficha, para copiar (mantém séries e, na ficha da academia, repetições e descanso).
const copyItems = (key) => planOf(key, 'normal').map((it) => ({
  id: it.id, sets: it.sets,
  ...(it.custom ? { custom: { repMin: it.repMin, repMax: it.repMax, rest: it.rest, ...(it.perSet ? { perSet: it.perSet } : {}), ...(it.note ? { note: it.note } : {}) } } : {})
}));

function fichaPick(id) {
  const { param: fid, extra: key } = parseRoute();
  const swapping = fsheet.type === 'swap';
  const from = fsheet.id;
  changeFicha(() => {
    if (BUILT_IN[fid]) { if (swapping) editSwap(profile, key, from, id); else editAdd(profile, key, id); return; }
    const ficha = ownFicha(fid);
    const t = ficha.trainings.find((x) => workoutKey(x) === key);
    if (swapping) t.items = t.items.map((it) => (it.id === from ? { id, sets: it.sets, ...(it.custom && exercises[id].unit === exercises[from].unit ? { custom: { ...it.custom, note: undefined } } : {}) } : it));
    else t.items.push({ id, sets: isCardio(id) ? 1 : 3 });
    // Exercício próprio viaja junto com o perfil.
    touch(ficha);
  });
}

const fichaActions = {
  'close-ficha-sheet': () => { fsheet = null; render(); },
  'ficha-new': () => { fsheet = { type: 'new' }; render(); },
  'ficha-copy': (el) => { fsheet.name = document.getElementById('ficha-name').value; fsheet.choice = el.dataset.id; render(); },
  'ficha-rename': () => { fsheet = { type: 'rename-ficha' }; render(); },
  'training-new': () => { fsheet = { type: 'new-training' }; render(); },
  'training-rename': () => { fsheet = { type: 'rename-training' }; render(); },
  'ficha-save-name': () => {
    const name = document.getElementById('ficha-name')?.value.trim();
    if (!name || !fsheet) return;
    const { param: fid, extra: key } = parseRoute();
    const { type, choice } = fsheet;
    if (type === 'new') {
      const source = choice ? trainingsOf(choice).map(([k]) => ({ name: trainingName(k), items: copyItems(k) })) : [];
      const ficha = createFicha(profile, name, source);
      registerFichas(profile);
      data.saveProfile(profile);
      fsheet = null;
      return go(`fichas/${ficha.id}`);
    }
    if (type === 'new-training') {
      const t = { key: `k${newId()}`, name, items: [] };
      changeFicha(() => { const f = ownFicha(fid); f.trainings.push(t); touch(f); });
      return go(`fichas/${fid}/${workoutKey(t)}`);
    }
    changeFicha(() => {
      if (type === 'rename-ficha') { const f = ownFicha(fid); f.name = name; touch(f); }
      else if (BUILT_IN[fid]) editName(profile, key, name);
      else { const f = ownFicha(fid); f.trainings.find((t) => workoutKey(t) === key).name = name; touch(f); }
    });
  },
  'ficha-use': () => {
    const { param: fid } = parseRoute();
    if (BUILT_IN[fid]) { profile.ficha = null; profile.plan = fid === 'evo' ? 'evo' : null; } else profile.ficha = fid;
    registerFichas(profile);
    ensureSplit();
    data.saveProfile(profile);
    render();
  },
  'ficha-delete': async () => {
    const { param: fid } = parseRoute();
    if (!(await confirma(`Excluir a ficha ${ownFicha(fid).name}?`, 'O histórico dos treinos continua guardado.', 'Excluir', { perigo: true }))) return;
    const f = ownFicha(fid);
    if (!f) return go('fichas');
    changeFicha(() => { f.deleted = true; touch(f); if (profile.ficha === fid) profile.ficha = null; });
    go('fichas');
  },
  'ficha-ex': (el) => { fsheet = { type: 'ex', id: el.dataset.id }; render(); },
  'ficha-swap': () => { fsheet = { type: 'swap', id: fsheet.id }; render(); },
  'ficha-add': () => { fsheet = { type: 'add' }; render(); },
  'ficha-pick': (el) => fichaPick(el.dataset.id),
  'ficha-remove': () => {
    const { param: fid, extra: key } = parseRoute();
    const id = fsheet.id;
    changeFicha(() => {
      if (BUILT_IN[fid]) return editRemove(profile, key, id);
      const f = ownFicha(fid);
      const t = f.trainings.find((x) => workoutKey(x) === key);
      t.items = t.items.filter((it) => it.id !== id);
      touch(f);
    });
  },
  'training-reset': async () => {
    if (!(await confirma('Desfazer suas mudanças neste treino?', '', 'Desfazer'))) return;
    changeFicha(() => resetEdit(profile, parseRoute().extra));
  },
  'training-delete': async () => {
    const { param: fid, extra: key } = parseRoute();
    if (lastUsable(fid, key)) return avisa('A ficha em uso precisa de pelo menos um treino.');
    if (!(await confirma(`Excluir ${trainingName(key)}?`, 'O histórico continua guardado.', 'Excluir', { perigo: true }))) return;
    changeFicha(() => { const f = ownFicha(fid); f.trainings.find((t) => workoutKey(t) === key).removed = true; touch(f); });
    go(`fichas/${fid}`);
  },
  'training-today': () => go(`treino/x-${parseRoute().extra}/normal`),
  'build-set': (el) => {
    const field = el.dataset.i;
    buildForm[field] = BUILD[field].find(([v]) => String(v) === el.dataset.id)[0];
    render();
  },
  'build-avoid': (el) => {
    const v = el.dataset.id;
    buildForm.avoid = buildForm.avoid.includes(v) ? buildForm.avoid.filter((x) => x !== v) : [...buildForm.avoid, v];
    render();
  },
  'build-go': () => {
    const n = liveFichas(profile).filter((f) => f.name.startsWith('Montada para mim')).length;
    const ficha = createFicha(profile, `Montada para mim${n ? ` ${n + 1}` : ''}`, buildTrainings(buildForm, profile.unavailable || {}));
    registerFichas(profile);
    data.saveProfile(profile);
    go(`fichas/${ficha.id}`);
  }
};

// Tela Treinos: próximo treino, resumo da semana, histórico e evolução das cargas.

// ---------- Recordes ----------
// Melhor carga do treino: a maior, ou a menor ajuda no aparelho assistido.
const bestLoadOf = (r) => {
  const loads = (r.sets || []).map((x) => x.load || 0);
  return exercises[r.exerciseId]?.assisted ? Math.min(...loads) : Math.max(0, ...loads);
};
// Série de cargas máximas por treino (do mais antigo ao mais novo), por exercício com carga.
function loadSeries(list) {
  const out = {};
  [...list].reverse().forEach((w) => (w.results || []).forEach((r) => {
    const ex = exercises[r.exerciseId];
    if (!ex?.increment || !r.sets?.length) return;
    const m = bestLoadOf(r);
    if (m > 0 || ex.assisted) (out[r.exerciseId] = out[r.exerciseId] || []).push({ date: w.date, load: m });
  }));
  return out;
}
function isNewRecord(result, prev) {
  const ex = exercises[result.exerciseId];
  if (!ex?.increment || !result.sets?.length) return false;
  const before = (loadSeries(prev)[result.exerciseId] || []).map((x) => x.load);
  return before.length > 0 && before.every((load) => gain(load, bestLoadOf(result), ex) > 0);
}
// Datas embaixo do gráfico: a primeira, a última e no máximo 5 no total, para não encostarem.
function chartDates(pts, xy, y) {
  const last = pts.length - 1;
  const n = Math.min(pts.length, 5);
  const picks = [...new Set(Array.from({ length: n }, (_, k) => Math.round((k * last) / (n - 1))))];
  return picks.map((i) => `<text x="${xy[i][0].toFixed(1)}" y="${y}" text-anchor="${i === 0 ? 'start' : i === last ? 'end' : 'middle'}">${fmtDate(pts[i].date)}</text>`).join('');
}
function lineChart(pts, label, ex) {
  if (pts.length < 2) return '<small class="muted">Faça mais um treino para ver o gráfico.</small>';
  const w = 300, h = 80, pad = 8;
  const ys = pts.map((p) => p.load);
  const min = Math.min(...ys), max = Math.max(...ys), span = max - min || 1;
  const xy = pts.map((p, i) => [pad + (i * (w - pad * 2)) / (pts.length - 1), h - pad - ((p.load - min) / span) * (h - pad * 2)]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const record = ex?.assisted ? min : max;
  const best = ys.indexOf(record);
  return `<svg class="weight-chart weight-chart--dates" viewBox="0 0 ${w} ${h + 20}" role="img" aria-label="${esc(label)}: de ${fmtNum(ys[0])} para ${fmtNum(ys[ys.length - 1])} kg, recorde ${fmtNum(record)} kg">
    <path d="${d}" fill="none" stroke="var(--green-d)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${xy.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === best ? 5 : 3.5}" fill="${i === best ? 'var(--gold)' : 'var(--green-d)'}"/>`).join('')}
    ${chartDates(pts, xy, h + 14)}
  </svg>`;
}
function recordsBlock(list) {
  const series = loadSeries(list);
  const ids = Object.keys(series).filter((id) => series[id].length > 1).sort((a, b) => (exercises[a].name).localeCompare(exercises[b].name, 'pt-BR'));
  if (!ids.length) return '';
  return `<ul class="hist-list">${ids.map((id) => {
    const pts = series[id]; const ex = exercises[id];
    const best = pts.reduce((m, x) => (gain(m.load, x.load, ex) > 0 ? x : m), pts[0]);
    return `<li><details class="hist"><summary><span class="hist__text"><span class="hist__title">${esc(ex.name)}</span><span class="tags" style="margin-top:4px"><span class="tag">${icon.medal(14)}${fmtLoad(best.load, ex)}</span><span class="tag">${fmtDate(best.date)}</span></span></span><span class="hist__chev" aria-hidden="true">${icon.back(18)}</span></summary><div style="padding:8px 4px">${lineChart(pts, ex.name, ex)}</div></details></li>`;
  }).join('')}</ul>`;
}
// Quilos levantados (peso × repetições). Tempo e aparelho assistido não entram.
const liftedKg = (results) => Math.round(results.reduce((t, r) => { const ex = exercises[r.exerciseId]; return t + (r.sets || []).reduce((a, x) => a + x.load * (ex?.unit || ex?.assisted ? 0 : x.reps) * (ex?.perSide ? 2 : 1), 0); }, 0));
const setCount = (results) => results.reduce((t, r) => t + r.sets.length, 0);

// Volume e minutos desta semana, comparados com a anterior.
function weekTotals(list) {
  const ws = weekStart();
  const pd = new Date(`${ws}T12:00:00`); pd.setDate(pd.getDate() - 7);
  const prevStart = pd.toLocaleDateString('sv-SE');
  const vol = (w) => (w.results || []).reduce((t, r) => { const ex = exercises[r.exerciseId]; return t + (r.sets || []).reduce((a, x) => a + x.load * (ex?.unit || ex?.assisted ? 0 : x.reps) * (ex?.perSide ? 2 : 1), 0); }, 0);
  const cur = list.filter((w) => w.date >= ws);
  if (!cur.length) return '';
  const sum = (a, f) => a.reduce((t, w) => t + f(w), 0);
  const v = Math.round(sum(cur, vol));
  const before = Math.round(sum(list.filter((w) => w.date >= prevStart && w.date < ws), vol));
  const mins = sum(cur, (w) => w.minutes || 0);
  const diff = before && v !== before ? ` (${v > before ? '+' : ''}${fmtNum(v - before)})` : '';
  return [v ? `${fmtNum(v)} kg levantados${diff}` : '', mins ? `${fmtNum(mins)} min` : ''].filter(Boolean).join(' · ');
}

// Correção de um treino salvo: carga e repetições de cada série, no próprio cartão.
let fixing = null;   // treino em correção
function fixForm(w, i) {
  const rows = (w.results || []).map((r, k) => {
    const ex = exercises[r.exerciseId];
    const unit = ex?.unit === 's' ? 's' : ex?.unit === 'min' ? 'min' : 'reps';
    const sets = r.sets.map((st, n) => `<li class="fix__set"><span>${n + 1}</span>
      <input data-fix="load" data-k="${k}" data-n="${n}" inputmode="decimal" autocomplete="off" value="${typedNum(st.load)}" aria-label="Carga da série ${n + 1}"><small>kg</small>
      <input data-fix="reps" data-k="${k}" data-n="${n}" inputmode="numeric" autocomplete="off" value="${st.reps}" aria-label="${unit} da série ${n + 1}"><small>${unit}</small></li>`).join('');
    return `<li><b>${esc(ex?.name || r.exerciseId)}</b><ul>${sets}</ul></li>`;
  }).join('');
  return `<div class="fix"><ul>${rows}</ul>
    <div class="hist__actions">
      <button type="button" class="pill-btn" data-action="save-fix" data-i="${i}">${icon.check(16)} Salvar</button>
      <button type="button" class="pill-btn" data-action="cancel-fix">Cancelar</button>
    </div></div>`;
}
// Se o treino corrigido é o mais recente do exercício, a carga do próximo treino acompanha.
async function saveFix(i) {
  const w = (history || [])[i];
  if (!w) return;
  const value = (kind, k, n) => $app.querySelector(`[data-fix="${kind}"][data-k="${k}"][data-n="${n}"]`)?.value || '';
  let changed = false;
  const results = w.results.map((r, k) => {
    const sets = r.sets.map((st, n) => {
      const load = parseKg(value('load', k, n));
      const reps = value('reps', k, n).trim();
      return { load: load ?? st.load, reps: /^\d{1,3}$/.test(reps) ? Number(reps) : st.reps };
    });
    if (sets.every((st, n) => st.load === r.sets[n].load && st.reps === r.sets[n].reps)) return r;
    changed = true;
    const shift = sets[0].load - r.sets[0].load;
    const nextLoad = Math.max(0, Math.round(((r.nextLoad ?? r.sets[0].load) + shift) * 100) / 100);
    const latest = history.find((x) => x.results?.some((y) => y.exerciseId === r.exerciseId)) === w;
    if (latest && profile.lastSets?.[r.exerciseId]?.date === w.date) {
      profile.lastSets[r.exerciseId] = { date: w.date, sets };
      if (shift) profile.loads[r.exerciseId] = nextLoad;
    }
    return { ...r, sets, nextLoad };
  });
  fixing = null;
  if (changed) {
    await data.updateWorkout({ ...w, results });
    await data.saveProfile(profile);
    history = await data.getWorkouts();
  }
  render();
}

// Páginas abertas pelos quadrados da tela Treinos.
const TREINOS_SUBS = {
  recordes: { short: 'Recordes', title: 'Recordes', icon: icon.medal },
  historico: { short: 'Histórico', title: 'Histórico', icon: icon.history },
  evolucao: { short: 'Evolução', title: 'Evolução das cargas', icon: icon.trend }
};
function evoRow(e) {
  const ex = exercises[e.id];
  const diff = gain(e.from, e.to, ex);
  return `<li><span class="evo__text"><span>${esc(ex.name)}</span><span class="evo__val">${e.from && e.to ? fmtNum(e.from) : fmtLoad(e.from, ex)} → <b>${fmtLoad(e.to, ex)}</b></span></span>${diff ? `<em${diff < 0 ? ' class="evo__down"' : ''}>${e.to > e.from ? '+' : '−'}${fmtNum(Math.abs(diff))}</em>` : ''}</li>`;
}
function treinosView() {
  const sub = parseRoute().param;
  const list = history || [];
  const ws = weekStart();
  const thisWeek = new Set(list.filter((w) => w.date >= ws).map((w) => w.date)).size;   // dias treinados
  const goal = trainingDays().length;
  const weekDates = new Set(list.filter((w) => w.date >= ws).map((w) => w.date));
  const next = currentLesson();
  const muscleOf = (w) => (w.title || '').split(' · ')[1] || w.title || 'Treino';
  const levelName = (id) => levels.find((l) => l.id === id)?.name || '';
  const volume = (w) => (w.results || []).reduce((t, r) => {
    const ex = exercises[r.exerciseId];
    return t + (r.sets || []).reduce((a, x) => a + x.load * (ex?.unit || ex?.assisted ? 0 : x.reps) * (ex?.perSide ? 2 : 1), 0);
  }, 0);

  // Evolução: primeira carga registrada × carga atual, por exercício.
  const first = {};
  [...list].reverse().forEach((w) => (w.results || []).forEach((r) => {
    if (first[r.exerciseId] === undefined && r.sets?.length) first[r.exerciseId] = r.sets[0].load;
  }));
  const evo = Object.keys(first)
    .filter((id) => exercises[id]?.increment && list.filter((w) => w.results?.some((r) => r.exerciseId === id)).length > 1)
    .map((id) => ({ id, from: first[id], to: profile.loads[id] ?? first[id] }))
    .sort((a, b) => gain(b.from, b.to, exercises[b.id]) - gain(a.from, a.to, exercises[a.id]));
  // Separada por treino: cada exercício fica no treino em que foi feito por último.
  const evoGroups = {};
  evo.forEach((e) => {
    const w = list.find((x) => x.results?.some((r) => r.exerciseId === e.id));
    const key = w.workout || w.title || 'Treino';
    (evoGroups[key] = evoGroups[key] || { title: w.title || 'Treino', rows: [] }).rows.push(e);
  });
  const evoList = Object.values(evoGroups).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));

  const aberto = sub === 'historico' && parseRoute().extra && workoutByKey(decodeKey(parseRoute().extra));
  if (aberto) return workoutPage(aberto, '#/treinos/historico');

  const items = list.map((w) => {
    const v = volume(w);
    const key = data.entryKey(w), mini = fotos.mini(key);
    return `<li><a class="hist" href="#/treinos/historico/${encodeURIComponent(key)}">
        <span class="hist__date"><b>${fmtDate(w.date)}</b><small>${esc(weekday(w.date))}</small></span>
        <span class="hist__text">
          <span class="hist__title">${esc(w.title || 'Treino')}</span>
          <span class="tags" style="margin-top:4px">
            ${w.level ? `<span class="tag">${icon.layers(13)}${esc(levelName(w.level))}</span>` : ''}
            ${w.minutes ? `<span class="tag">${icon.timer(13)}${w.minutes} min</span>` : ''}
            ${v ? `<span class="tag">${icon.weight(13)}${fmtNum(Math.round(v))} kg</span>` : ''}
          </span>
        </span>
        ${mini ? `<img class="hist__foto" src="${mini}" width="48" height="48" alt="">` : ''}
        <span class="hist__chev" aria-hidden="true">${icon.back(18)}</span>
    </a></li>`;
  }).join('');

  if (TREINOS_SUBS[sub]) {
    const later = '<p class="muted">Aparece a partir do segundo treino do mesmo exercício.</p>';
    const body = history === null ? '<div class="skeleton" role="status" aria-label="Carregando"><i></i><i></i><i></i></div>'
      : sub === 'recordes' ? recordsBlock(list) || later
      : sub === 'evolucao' ? evoList.map((g) => `<h2 class="evo__group">${esc(g.title)}</h2>
    <ul class="evo">${g.rows.map(evoRow).join('')}</ul>`).join('') || later
      : list.length ? `<ul class="hist-list">${items}</ul>`
      : `<div class="mascot-row">${mascot(84)}<p class="bubble">Nenhum treino ainda. Faça o primeiro na trilha e ele aparece aqui!</p></div>`;
    return `<section class="screen screen--nav">
    <div class="topbar">
      <a class="icon-btn" href="#/treinos" aria-label="Voltar para Treinos">${icon.back(24)}</a>
      <h1 class="topbar__title">${TREINOS_SUBS[sub].title}</h1>
      <span style="width:44px"></span>
    </div>
    ${body}
    <div class="spacer"></div>
    ${bottomNav('treinos')}
  </section>`;
  }

  return `<section class="screen screen--nav">
    <h1 class="display" style="font-size:28px">Seus treinos</h1>

    <div class="week-card">
      <p class="week-card__num"><b>${thisWeek}<i>/${goal}</i></b><span>dias nesta semana</span></p>
      ${weekStrip(weekDates)}
      ${weekTotals(list) ? `<span class="week-card__totals">${weekTotals(list)}</span>` : ''}
    </div>

    ${next ? `<a class="next-card" href="#/trilha">
      <span class="next-card__icon">${icon.playLine(22)}</span>
      <span><span class="eyebrow">PRÓXIMO TREINO</span><span class="next-card__title">${esc(lessonTitle(next))}</span></span>
      <span class="next-card__go">${icon.arrow(20)}</span>
    </a>` : ''}

    <ul class="set-group"><li><a class="set-row" href="#/fichas">${setValue('Minhas fichas', esc(fichaName()))}</a></li></ul>

    <nav class="tiles" aria-label="Seus dados">
      ${Object.entries(TREINOS_SUBS).map(([id, t]) => `<a class="tile" href="#/treinos/${id}">${t.icon(30)}<span>${t.short}</span></a>`).join('')}
    </nav>

    <div class="spacer"></div>
    ${bottomNav('treinos')}
  </section>`;
}

// Perfil: nível, evolução do Treinitto, conquistas e ajustes.
// Perfil: topo (avatar, nível), menu com as subtelas e a evolução do Treinitto.
function perfilView() {
  const sub = parseRoute().param;
  if (sub === 'visual') return shopView();
  if (sub === 'conquistas') {
    const groups = achievementGroups(profile, history || [], exercises, unitsDone());
    const one = groups.flatMap((c) => c.series).find((x) => x.id === parseRoute().extra);
    return one ? perfilSub('conquistas', one.name, serieBody(one), '#/perfil/conquistas') : perfilSub('conquistas', 'Conquistas', conquistasBody(groups));
  }
  if (sub === 'ajustes') return perfilSub('ajustes', 'Ajustes', ajustesBody());
  if (sub === 'galeria') {
    const w = parseRoute().extra && workoutByKey(decodeKey(parseRoute().extra));
    return w ? workoutPage(w, '#/perfil/galeria') : perfilSub('galeria', 'Galeria', galeriaBody());
  }
  if (sub === 'backup') return perfilSub('backup', 'Backup', backupBody());
  if (sub === 'semana') return perfilSub('semana', 'Editar semana', semanaBody(), '#/perfil/ajustes');

  const lv = levelInfo(profile.xp);
  const list = history || [];
  const badges = achievements(profile, list, exercises, unitsDone());
  const got = badges.filter((b) => b.done).length;
  const best = Math.max(profile.bestStreak || 0, profile.streak);
  const lastB = profile.lastBackup;
  const backupLate = !lastB || daysBetween(lastB, today()) >= 14;

  const stages = STAGES.map((st, i) => {
    const unlocked = lv.stage >= i + 1;
    return `<li class="evo-stage ${unlocked ? '' : 'evo-stage--locked'} ${lv.stage === i + 1 ? 'evo-stage--now' : ''}">
      ${avatarSvg(stagePreset(i + 1), 104, { locked: !unlocked, inteiro: true, className: 'evo-stage__img' })}
      <b>${unlocked ? esc(st.name) : '???'}</b>
      <small>${unlocked ? esc(st.desc) : `Nível ${st.level}`}</small>
    </li>`;
  }).join('');

  const row = (href, emoji, title, badge = '', warn = false) => `<li><a class="menu-row" href="#/perfil/${href}">
      <span class="menu-row__icon" aria-hidden="true">${emoji}</span>
      <span class="menu-row__title">${title}</span>
      ${badge ? `<span class="menu-row__badge ${warn ? 'menu-row__badge--warn' : ''}">${badge}</span>` : ''}
      <span class="menu-row__chev" aria-hidden="true">${icon.back(18)}</span>
    </a></li>`;

  return `<section class="screen screen--nav">
    <div class="hero">
      <span class="coins-pill" aria-label="${profile.coins || 0} moedas">${icon.coin(18)}${fmtNum(profile.coins || 0)}</span>
      <a class="hero__mascot" href="#/perfil/visual" aria-label="Personalizar o Treinitto">${mascot(200, myAvatar(), { anim: 'parado' })}<span class="hero__edit" aria-hidden="true">${icon.palette(18)}</span></a>
      <span class="eyebrow">${esc(STAGES[lv.stage - 1].name.toUpperCase())}</span>
      <h1 class="display hero__name">${esc(profile.name || 'Você')}</h1>
      <p class="hero__facts">${list.length} ${list.length === 1 ? 'treino' : 'treinos'} · melhor sequência: ${best} ${best === 1 ? 'dia' : 'dias'}</p>
      <div class="lvl">
        <span class="lvl__badge" aria-hidden="true">${lv.level}</span>
        <div class="lvl__info">
          <span class="lvl__title">Nível ${lv.level} · ${esc(lv.title)}</span>
          <span class="lvl__bar" role="progressbar" aria-label="Progresso do nível" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${lv.pct}"><i style="width:${lv.pct}%"></i></span>
          <small>${lv.to ? `${fmtNum(profile.xp)} / ${fmtNum(lv.to)} XP` : `${fmtNum(profile.xp)} XP · máximo!`}</small>
        </div>
      </div>
    </div>

    <ul class="menu">
      ${fotos.disponivel() ? row('galeria', icon.image(22), 'Galeria', comFoto().length || '') : ''}
      ${row('visual', icon.palette(22), 'Personalizar', `${icon.coin(15)} ${fmtNum(profile.coins || 0)}`)}
      ${row('conquistas', icon.trophy(22), 'Conquistas', `${got}/${badges.length}`)}
      ${row('ajustes', icon.settings(22), 'Ajustes')}
      <li><button type="button" class="menu-row" data-action="toggle-home">
        <span class="menu-row__icon" aria-hidden="true">${icon.list(22)}</span>
        <span class="menu-row__title">Tela inicial</span>
        <span class="menu-row__badge">${profile.homeView === 'trail' ? 'Trilha' : 'Lista'}</span>
      </button></li>
      ${row('backup', icon.save(22), 'Backup', backupLate ? icon.clock(15) : `${icon.check(12)} ${fmtDate(lastB)}`, backupLate)}
    </ul>

    <h2 class="section-title">${icon.trend(18)} Evolução</h2>
    <ol class="evo-path">${stages}</ol>

    <div class="spacer"></div>
    ${bottomNav('perfil')}
  </section>`;
}

// ---------- Loja: personalizar o Treinitto ----------
const ownsItem = (cat, item) => isFree(item)
  || (item.level && levelInfo(profile.xp).level >= item.level)
  || (profile.avatarOwned || []).includes(`${cat}:${item.id}`);

function shopView() {
  const base = myAvatarBase();
  const cat = shop.cat;
  const prev = shop.preview && shop.preview.cat === cat ? itemOf(cat, shop.preview.id) : null;
  const shown = prev ? { ...base, [cat]: prev.id } : base;
  const coins = profile.coins || 0;
  const lvNow = levelInfo(profile.xp).level;

  const tabs = AVATAR_CATS.map((c) => `<button type="button" role="tab" class="shop-tab" aria-selected="${c.id === cat}" data-action="shop-cat" data-cat="${c.id}">
      <span aria-hidden="true">${icon[c.ico](22)}</span><small>${c.name}</small></button>`).join('');

  // Primeiro o que já é seu; depois do mais barato ao mais caro; no fim, o que libera por nível.
  const peso = (it) => (ownsItem(cat, it) ? -1 : it.price || 1e6 + it.level);
  const items = [...AVATAR_ITEMS[cat]].sort((a, b) => peso(a) - peso(b)).map((it) => {
    const owned = ownsItem(cat, it);
    const worn = base[cat] === it.id;
    const trying = prev?.id === it.id;
    const status = worn ? `<span class="shop-item__tag shop-item__tag--on">${icon.check(12)}</span>`
      : owned ? ''
      : it.level ? `<span class="shop-item__tag">${icon.lock(12)} Nv ${it.level}</span>`
      : `<span class="shop-item__tag ${coins >= it.price ? 'shop-item__tag--buy' : ''}">${icon.coin(14)} ${it.price}</span>`;
    return `<li><button type="button" class="shop-item ${worn ? 'shop-item--worn' : ''} ${trying ? 'shop-item--try' : ''} ${owned ? '' : 'shop-item--locked'}"
        data-action="shop-item" data-cat="${cat}" data-id="${it.id}" aria-label="${esc(it.name)}${worn ? ', vestindo' : owned ? '' : it.level ? `, libera no nível ${it.level}` : `, ${it.price} moedas`}">
        ${avatarSvg({ ...base, [cat]: it.id }, 96, { inteiro: cat === 'plates' || cat === 'neck', className: 'shop-item__img' })}
        <b>${esc(it.name)}</b>${status}
      </button></li>`;
  }).join('');

  let bar = '';
  if (prev && !ownsItem(cat, prev)) {
    bar = prev.level
      ? `<button type="button" class="btn btn--secondary" disabled>${icon.lock(18)} Libera no nível ${prev.level} (você está no ${lvNow})</button>`
      : coins >= prev.price
        ? `<button type="button" class="btn btn--primary" data-action="shop-buy">${icon.coin(18)} ${prev.price} · Comprar ${esc(prev.name)}</button>`
        : `<button type="button" class="btn btn--secondary" disabled>Faltam ${icon.coin(16)} ${prev.price - coins}</button>`;
    bar += `<button type="button" class="btn btn--ghost" data-action="shop-cancel">${icon.close(18)} Tirar</button>`;
  }

  return `<section class="screen screen--nav shop">
    <div class="topbar">
      <a class="icon-btn" href="#/perfil" aria-label="Voltar">${icon.back(24)}</a>
      <h1 class="topbar__title">Personalizar</h1>
      <span class="coins-pill coins-pill--inline" aria-label="${coins} moedas">${icon.coin(18)}${fmtNum(coins)}</span>
    </div>
    <div class="shop-top">
      <div class="shop-stage ${prev ? 'shop-stage--try' : ''}">${avatarSvg(shown, 200, { anim: 'parado' })}</div>
      <div class="shop-tabs" role="tablist" aria-label="Partes do Treinitto">${tabs}</div>
    </div>
    <ul class="shop-grid">${items}</ul>
    ${bar ? `<div class="shop-bar">${bar}</div>` : ''}
    <p class="muted" style="font-size:13px;text-align:center">${icon.coin(14)} 1 por série · +10 por treino · +30 por nível · +20 por conquista</p>
    <div class="spacer"></div>
    ${bottomNav('perfil')}
  </section>`;
}

// Moldura das subtelas do Perfil (voltar + título).
function perfilSub(route, title, body, back = '#/perfil') {
  return `<section class="screen screen--nav ${route === 'ajustes' ? 'screen--set' : ''}">
    <div class="topbar">
      <a class="icon-btn" href="${back}" aria-label="Voltar">${icon.back(24)}</a>
      <h1 class="topbar__title">${title}</h1>
      <span style="width:44px"></span>
    </div>
    ${body}
    <div class="spacer"></div>
    ${bottomNav('perfil')}
  </section>`;
}

// Semanas do plano com todos os treinos feitos.
function unitsDone() {
  const done = new Set(profile.completedLessons || []);
  const weeks = [...new Set([...done].map((id) => Number(/^u(\d+)-/.exec(id)?.[1])).filter(Boolean))];
  return weeks.filter((n) => { const sp = splitAt(profile, n); return unitAt(n, sp, orderAt(profile, n, sp)).lessons.every((l) => done.has(l.id)); }).length;
}

// Emblema: a arte própria, se houver (ver conquistas.js); senão, o desenho do app.
const BADGE_SHAPES = {
  flor: (() => { const p = []; for (let i = 0; i <= 72; i += 1) { const a = (i / 72) * Math.PI * 2, d = 43 + 3 * Math.cos(a * 12); p.push(`${(50 + d * Math.sin(a)).toFixed(1)} ${(48 - d * Math.cos(a)).toFixed(1)}`); } return `M${p.join('L')}Z`; })(),
  escudo: 'M50 3L88 14V48C88 71 71 86 50 94C29 86 12 71 12 48V14Z',
  hexagono: 'M50 3L90 25.5V70.5L50 93L10 70.5V25.5Z',
  octogono: 'M32 5H68L93 30V66L68 91H32L7 66V30Z',
  estrela: (() => { const p = []; for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2, d = i % 2 ? 38 : 46; p.push(`${(50 + d * Math.sin(a)).toFixed(1)} ${(48 - d * Math.cos(a)).toFixed(1)}`); } return `M${p.join('L')}Z`; })()
};
const drawnBadge = (shape, ico, size) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><path d="${BADGE_SHAPES[shape]}" class="bdg__edge" transform="translate(0 5)"/><path d="${BADGE_SHAPES[shape]}" class="bdg__rim"/><path d="${BADGE_SHAPES[shape]}" class="bdg__face" transform="translate(9 8.6) scale(.82)"/><path d="M24 40C27 27 37 20 49 19" class="bdg__shine"/></svg>
      <span class="bdg__ico">${ico.startsWith('m:') ? muscle(ico.slice(2), Math.round(size * 0.4)) : icon[ico](Math.round(size * 0.38))}</span>`;
const badgeArt = (b) => [b.id, b.series].find((k) => BADGE_ART.includes(k));
function badge(b, size = 84) {
  const own = badgeArt(b);
  // Em tamanho grande, a versão nítida; a miniatura fica atrás até ela carregar.
  const face = own
    ? `<img src="assets/badges/${size > 120 ? 'g/' : ''}${own}.webp" width="${size}" height="${size}" alt="" decoding="async" data-shape="${b.shape}" data-ico="${b.ico}"${size > 120 ? ` style="background:url(assets/badges/${own}.webp) center / contain no-repeat"` : ''}>`
    : drawnBadge(b.shape, b.ico, size);
  // Arte feita só para este nível já traz o que precisa; a da série ganha a faixa com o número.
  return `<span class="bdg bdg--${b.done ? b.metal : 'off'}" style="--s:${size}px" aria-hidden="true">${face}${b.label && own !== b.id ? `<span class="bdg__num">${b.label}</span>` : ''}</span>`;
}
// Sem internet: a arte grande cai para a miniatura, e a miniatura para o desenho do app.
document.addEventListener('error', (e) => {
  const el = e.target;
  if (!el.matches?.('.bdg img')) return;
  if (el.src.includes('/badges/g/')) { el.src = el.src.replace('/badges/g/', '/badges/'); return; }
  el.outerHTML = drawnBadge(el.dataset.shape, el.dataset.ico, el.width);
}, true);

// Emblema em tela cheia, para mexer com o dedo.
function badgeMask(b) {
  const own = badgeArt(b);
  return own ? new URL(`assets/badges/${own}.webp`, document.baseURI).href
    : `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${BADGE_SHAPES[b.shape]}"/></svg>`)}`;
}
function openBadge(id) {
  const b = achievements(profile, history || [], exercises, unitsDone()).find((x) => x.id === id);
  if (!b) return;
  verEmblema({
    html: badge(b, 288), nome: b.name, texto: b.desc, ganho: b.done, fechar: icon.close(24), mascara: badgeMask(b),
    rodape: b.done ? (b.date ? `Conquistada em ${fmtDate(b.date)}/${b.date.slice(0, 4)}` : 'Conquistada') : `${fmtNum(Math.floor(b.cur * 10) / 10)} / ${fmtNum(b.goal)}`
  });
}
// Fim do treino: a conquista mais rara gira e ganha cor; as outras aparecem embaixo. Depois, o confete de sempre.
async function celebrate(list, pieces) {
  if (!list.length) { setTimeout(() => confetti(pieces), 150); return; }
  const rank = (b) => METALS.indexOf(b.metal);
  const [top, ...rest] = [...list].sort((a, b) => rank(b) - rank(a));
  // Espera um instante pela imagem, para não girar vazio.
  const img = new Image(); img.src = `assets/badges/g/${badgeArt(top)}.webp`;
  await Promise.all([new Promise((ok) => setTimeout(ok, 150)), Promise.race([img.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 600))])]);
  if (parseRoute().name !== 'concluido') return;
  const MAX = 5, more = rest.length - MAX;
  verEmblema({
    html: badge(top, 288), nome: top.name, texto: top.desc, ganho: true, mascara: badgeMask(top), rodape: `+${list.length * 20} moedas`,
    festa: { apagado: badge({ ...top, done: false }, 288), metal: top.metal, raridade: rank(top),
      outros: rest.slice(0, MAX).map((b) => badge(b, 52)).join('') + (more > 0 ? `<b>+${more}</b>` : '') },
    aoFechar: () => { if (parseRoute().name === 'concluido') confetti(pieces); }
  });
}

const badgeBar = (b) => `<span class="ach__bar"><i style="width:${Math.floor((b.cur / b.goal) * 100)}%"></i></span>`;
const badgeRow = (b, tag = 'div', attrs = '') => `<li><${tag} class="ach"${attrs}>
    ${badge(b, 64)}
    <span class="ach__text"><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${b.done ? '' : `<span class="ach__prog">${badgeBar(b)}<span class="ach__val">${fmtNum(Math.floor(b.cur * 10) / 10)} / ${fmtNum(b.goal)}</span></span>`}</span>
    ${b.done ? `<span class="ach__val">${b.date ? `${fmtDate(b.date)}/${b.date.slice(2, 4)}` : icon.check(16)}</span>` : ''}
  </${tag}></li>`;

function conquistasBody(groups) {
  const all = groups.flatMap((c) => c.series.flatMap((x) => x.tiers));
  const got = all.filter((b) => b.done).length;
  // Em destaque, as três mais perto (uma por série).
  const near = groups.flatMap((c) => c.series).map((x) => x.tiers.find((b) => !b.done)).filter((b) => b && b.cur > 0)
    .sort((a, b) => b.cur / b.goal - a.cur / a.goal).slice(0, 3);
  // Cada série mostra o último emblema ganho, ou o primeiro ainda apagado.
  const tile = (x) => {
    const next = x.tiers.find((b) => !b.done);
    return `<li><a class="bdg-tile" href="#/perfil/conquistas/${x.id}">${badge(x.tiers.filter((b) => b.done).at(-1) || x.tiers[0], 84)}
      <b>${esc(x.name)}</b>${x.tiers.length > 1 ? `<small>${x.got} de ${x.tiers.length}</small>` : next ? '' : `<small>${icon.check(12)}</small>`}</a></li>`;
  };
  return `<div class="badges-head"><b>${got}</b><span>/ ${all.length}</span><span class="lvl__bar" style="flex:1"><i style="width:${Math.round((got / all.length) * 100)}%"></i></span></div>
    ${near.length ? `<h2 class="section-title">Mais perto</h2><ul class="ach-list">${near.map((b) => badgeRow(b, 'a', ` href="#/perfil/conquistas/${b.series}"`)).join('')}</ul>` : ''}
    ${groups.map((c) => `<h2 class="section-title">${c.name}</h2><ul class="bdg-grid">${c.series.map(tile).join('')}</ul>`).join('')}
    <p class="muted" style="font-size:13px;text-align:center">${icon.coin(14)} +20 por conquista</p>`;
}
const serieBody = (x) => `<ul class="ach-list">${x.tiers.map((b) => badgeRow(b, 'button', ` type="button" data-action="ver-emblema" data-id="${b.id}" aria-haspopup="dialog"`)).join('')}</ul>`;

// Ajustes: cada linha mostra o valor atual; o que tem escolha abre numa única folha.
let setSheet = null;   // 'plan' | 'goal' | 'days' | 'name' | 'weight' | 'home' | 'missing'
const HOMES = [['list', 'Lista'], ['trail', 'Trilha']];
const homeId = () => (profile.homeView === 'trail' ? 'trail' : 'list');
const missingIds = () => Object.keys(profile.unavailable || {});
const lastWeight = () => (profile.weights || []).at(-1);
function registraPeso(kg) {
  profile.weights = (profile.weights || []).filter((w) => w.date !== today());
  profile.weights.push({ date: today(), kg: Math.round(kg * 10) / 10 });
}

const setChev = () => `<span class="set-row__chev" aria-hidden="true">${icon.back(16)}</span>`;
const setValue = (title, value) => `<span class="set-row__title">${title}</span>${value ? `<span class="set-row__value">${value}</span>` : ''}${setChev()}`;
const openRow = (id, title, value) => `<li><button type="button" class="set-row" data-action="open-setting" data-id="${id}">${setValue(title, value)}</button></li>`;
const switchRow = (action, title, on) => `<li><button type="button" class="set-row" role="switch" aria-checked="${on}" data-action="${action}">
    <span class="set-row__title">${title}</span><span class="switch" aria-hidden="true"></span></button></li>`;
const setGroup = (title, rows) => `<div class="set-block">${title ? `<h2 class="set-block__title">${title}</h2>` : ''}<ul class="set-group">${rows}</ul></div>`;

function ajustesBody() {
  const goal = goals.find((g) => g.id === profile.goal);
  const lastW = lastWeight();
  const days = WEEKDAYS.filter((w) => trainingDays().includes(w.d)).map((w) => w.name.slice(0, 3).toLowerCase()).join(' ');
  const missing = missingIds().length;
  return `
    ${setGroup('Treino', `
      <li><a class="set-row" href="#/fichas">${setValue('Ficha', esc(fichaName()))}</a></li>
      ${openRow('goal', 'Objetivo', goal ? esc(goal.short) : '')}
      ${openRow('days', 'Dias de treino', days)}
      <li><a class="set-row" href="#/perfil/semana">${setValue('Ordem dos treinos', '')}</a></li>
      ${switchRow('toggle-autorest', 'Descanso automático', !!profile.autoRest)}
      ${missing ? openRow('missing', 'Não tem na academia', String(missing)) : ''}`)}
    ${setGroup('Você', `
      ${openRow('name', 'Nome na liga', esc(profile.name || 'Você'))}
      ${openRow('weight', 'Peso corporal', lastW ? `${fmtNum(lastW.kg)} kg` : 'Registrar')}
      ${openRow('nivel', 'Experiência', NIVEIS.find(([id]) => id === profile.nivelTreino)?.[1] || 'Escolher')}`)}
    <div class="set-block"><h2 class="set-block__title" id="pf-tema">Aparência</h2>
      <div class="segmented" role="radiogroup" aria-labelledby="pf-tema">
        ${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([id, n]) => `<button type="button" role="radio" aria-checked="${(profile.theme || 'auto') === id}" data-action="set-theme" data-id="${id}">${n}</button>`).join('')}
      </div>
      <ul class="set-group">
        ${switchRow('toggle-bigtext', 'Letras maiores', !!profile.bigText)}
        ${openRow('home', 'Tela inicial', HOMES.find(([id]) => id === homeId())[1])}
      </ul></div>
    ${setGroup('Ajuda', `
      <li><button type="button" class="set-row" data-action="open-help">${setValue('Como usar o app', '')}</button></li>
      <li><button type="button" class="set-row" data-action="export-ics">${setValue('Lembrete no calendário', '30 min antes')}</button></li>`)}
    ${accountCard()}
    <p class="set-credits">Ícones de músculo: game-icons.net (CC BY 3.0) · Fotos dos exercícios: free-exercise-db (domínio público) · Imagens dos equipamentos: Gym Guide, com autorização</p>`;
}

function settingSheet() {
  if (!setSheet) return '';
  const choices = (action, current, list) => `<ul class="set-group" role="radiogroup">${list.map(([id, title, desc]) => `<li>
      <button type="button" class="set-row" role="radio" aria-checked="${current === id}" data-action="${action}" data-id="${id}">
        <span class="set-row__title">${esc(title)}${desc ? `<small>${esc(desc)}</small>` : ''}</span>
        <span class="set-row__check" aria-hidden="true">${current === id ? icon.check(24) : ''}</span></button></li>`).join('')}</ul>`;
  let title, body;
  if (setSheet === 'goal') { title = 'Objetivo'; body = choices('set-goal', profile.goal, goals.map((g) => [g.id, g.short, g.desc])); }
  else if (setSheet === 'nivel') { title = 'Experiência'; body = choices('set-nivel', profile.nivelTreino, NIVEIS); }
  else if (setSheet === 'home') { title = 'Tela inicial'; body = choices('set-home', homeId(), HOMES); }
  else if (setSheet === 'days') {
    const split = SPLITS[desiredSplit()];
    title = 'Dias de treino';
    body = `<span class="sr-only" id="pf-dias">Dias de treino</span>${dayPicker(trainingDays(), 'pf-dias', 'profile')}
      <p class="set-note">${trainingDays().length} por semana · folga não quebra a sequência</p>
      <p class="set-note"><b>${esc(split.name)}</b><br>${esc(split.desc)}</p>`;
  } else if (setSheet === 'name') {
    title = 'Nome na liga';
    body = `<input class="set-input" id="set-name" type="text" maxlength="24" value="${esc(profile.name === 'Você' ? '' : profile.name || '')}" placeholder="Você" autocomplete="nickname" aria-label="Seu nome">
      <button type="button" class="btn btn--primary" data-action="close-setting">Salvar</button>`;
  } else if (setSheet === 'weight') {
    const weights = profile.weights || [];
    const lastW = lastWeight();
    const firstW = weights[0];
    const diff = lastW && weights.length > 1 ? Math.round((lastW.kg - firstW.kg) * 10) / 10 : null;
    title = 'Peso corporal';
    body = `<input class="set-input" type="number" inputmode="decimal" step="0.1" min="30" max="300" id="weight-input" placeholder="${lastW ? fmtNum(lastW.kg) : 'Ex.: 78,5'}" aria-label="Peso em kg">
      <button type="button" class="btn btn--primary" data-action="add-weight">Registrar</button>
      ${lastW ? `<p class="set-note">Último: <b>${fmtNum(lastW.kg)} kg</b> em ${fmtDate(lastW.date)}${diff === null ? '' : ` · ${diff > 0 ? '+' : ''}${fmtNum(diff)} kg desde ${fmtDate(firstW.date)}`}</p>${weightChart(weights)}` : ''}`;
  } else {
    title = 'Não tem na academia';
    body = missingIds().length ? `<ul class="set-group">${missingIds().map((id) => `<li><button type="button" class="set-row" data-action="unmark-unavailable" data-id="${id}">
        <span class="set-row__title">${esc(exercises[id]?.name || id)}</span><span class="set-row__value set-row__value--go">Voltar a usar</span></button></li>`).join('')}</ul>
      <p class="set-note">São trocados pela alternativa em todo treino.</p>` : '<p class="set-note">Nenhum exercício.</p>';
  }
  return `<div class="sheet-backdrop" data-action="close-setting"></div>
  <div class="sheet sheet--set" role="dialog" aria-modal="true" aria-labelledby="set-title" tabindex="-1">
    <div class="sheet__head"><h2 class="display sheet__title" id="set-title">${title}</h2>
      <button type="button" class="icon-btn" data-action="close-setting" aria-label="Fechar">${icon.close(24)}</button></div>
    ${body}
  </div>`;
}

// Editar semana: a pessoa muda a ordem dos treinos na trilha (vale da semana atual em diante).
function weekKeys() {
  const n = currentUnitN();
  const sp = splitAt(profile, n);
  return { n, sp, keys: orderedSeq(sp, orderAt(profile, n, sp)).map((e) => e[0]) };
}
function semanaBody() {
  const { n, sp, keys } = weekKeys();
  const done = new Set(profile.completedLessons);
  const seq = orderedSeq(sp, orderAt(profile, n, sp));
  const custom = !!orderAt(profile, n, sp);
  const rows = seq.map(([k, wkId], i) => {
    const wk = workouts[wkId];
    const isDone = done.has(`u${n}-${k}`);
    return `<li class="wk-edit ${isDone ? 'wk-edit--done' : ''}">
      <span class="wk-edit__n">${i + 1}</span>
      <span class="wk-edit__badge">${muscle(wk.ico, 26)}</span>
      <span class="wk-edit__name">${esc(wk.name)}${isDone ? ` <small>${icon.check(12)} feito</small>` : ''}</span>
      <button type="button" class="wl__icon" data-action="week-move" data-i="${i}" data-d="-1" aria-label="Subir ${esc(wk.name)}" ${i === 0 ? 'disabled' : ''}>${icon.up(20)}</button>
      <button type="button" class="wl__icon" data-action="week-move" data-i="${i}" data-d="1" aria-label="Descer ${esc(wk.name)}" ${i === seq.length - 1 ? 'disabled' : ''}>${icon.down(20)}</button>
    </li>`;
  }).join('');
  return `<div class="mascot-row">${mascot(72)}<p class="bubble">Mude a ordem. A trilha segue daqui pra frente.</p></div>
    <p class="eyebrow" style="margin:4px 0">${icon.calendar(14)} SEMANA ${n} EM DIANTE</p>
    <ol class="wk-edit-list">${rows}</ol>
    ${custom ? `<button type="button" class="btn btn--ghost" data-action="week-reset">${icon.undo(18)} Voltar à ordem padrão</button>` : ''}`;
}


// ---------- Conta (nuvem) ----------

const fmtClock = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
let authMsg = '';          // mensagem de erro/sucesso do formulário de conta
let authBusy = false;
let authEmail = '';         // o e-mail digitado não some quando o formulário é redesenhado

function accountCard() {
  if (!data.authEnabled()) {
    return `<div class="acct"><p class="acct__title">${icon.shield(20)} Salvar na nuvem</p>
      <small>Ainda não está ligado. Siga o passo a passo do README (Firebase) para guardar seu perfil e seu progresso online.</small></div>`;
  }
  const u = data.cloudUser();
  if (u) {
    const st = data.syncStatus();
    const label = st.state === 'error' ? 'Sem conexão. Tento de novo sozinho.' : st.state === 'pending' ? 'Salvando…' : st.at ? `Tudo salvo às ${fmtClock(st.at)}` : 'Conectado';
    return `<div class="acct acct--on"><p class="acct__title">${icon.check(20)} Salvo na nuvem</p>
      <small>${esc(u.email)} · ${label}</small>
      <div class="acct__row">
        <button type="button" class="btn btn--secondary" data-action="sync-now">${icon.swap(18)} Sincronizar</button>
        <button type="button" class="btn btn--ghost" data-action="auth-signout">Sair</button>
      </div></div>`;
  }
  return `<form class="acct" data-form="auth" novalidate>
    <p class="acct__title">${icon.user(20)} Entrar na sua conta</p>
    <label class="field"><span>E-mail</span><input id="auth-email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" placeholder="voce@email.com" value="${esc(authEmail)}"></label>
    <label class="field"><span>Senha</span><input id="auth-pass" type="password" autocomplete="current-password" placeholder="mínimo 6 caracteres"></label>
    ${authMsg ? `<p class="acct__msg" role="alert">${esc(authMsg)}</p>` : ''}
    <div class="acct__row">
      <button type="submit" class="btn btn--primary" ${authBusy ? 'disabled' : ''}>Entrar</button>
      <button type="button" class="btn btn--secondary" data-action="auth-signup" ${authBusy ? 'disabled' : ''}>Criar conta</button>
    </div>
    <small style="text-align:center">Primeira vez? Toque em Criar conta.</small>
    <button type="button" class="linkbtn" data-action="auth-reset">Esqueci a senha</button>
  </form>`;
}

const authError = (err) => {
  const c = err?.code || '';
  if (/invalid-credential|wrong-password|user-not-found/.test(c)) return 'E-mail ou senha incorretos.';
  if (c.includes('email-already-in-use')) return 'Esse e-mail já tem conta. Toque em Entrar.';
  if (c.includes('weak-password')) return 'Senha fraca: use pelo menos 6 caracteres.';
  if (c.includes('invalid-email')) return 'E-mail inválido.';
  if (c.includes('network')) return 'Sem internet agora. Tente de novo.';
  if (c.includes('too-many-requests')) return 'Muitas tentativas. Espere um pouco.';
  return 'Não deu certo. Tente de novo.';
};

// Depois de entrar: o aparelho recebeu dados da nuvem → recarrega perfil, histórico e treino em andamento.
async function adoptCloud() {
  profile = await data.getProfile();
  registerCustom();
  history = null;
  streakOnOpen = profile.streak;
  refreshWeekAndStreak();
  if (profile.goal) draft = { goal: profile.goal, trainingDays: [...trainingDays()] };
  if (ensureSplit()) data.saveProfile(profile);
  session = null;
  restoreSession();
}

async function doAuth(kind) {
  const email = document.getElementById('auth-email')?.value.trim();
  const pass = document.getElementById('auth-pass')?.value;
  if (email) authEmail = email;
  if (!email || !pass) { authMsg = 'Preencha e-mail e senha.'; return render(); }
  authBusy = true; authMsg = ''; render();
  try {
    const r = await (kind === 'signup' ? data.signUp(email, pass) : data.signIn(email, pass));
    authBusy = false;
    if (r.changed) await adoptCloud();
    location.hash = profile.goal ? '#/trilha' : '#/objetivo';
    render();
  } catch (err) {
    authBusy = false; authMsg = authError(err); render();
  }
}

function backupBody() {
  return `<div class="mascot-row">${mascot(84)}<p class="bubble">Salve um arquivo com tudo. Se trocar de celular, é só restaurar.</p></div>
    <div class="backup">
      <button type="button" class="backup__btn" data-action="export-backup">${icon.download(22)}<span>Salvar</span></button>
      <label class="backup__btn">${icon.upload(22)}<span>Restaurar</span><input type="file" accept="application/json,.json" data-change="import" hidden></label>
    </div>
    ${backupHint()}
    ${accountCard()}`;
}

// Lembrete discreto: nunca fez backup ou faz mais de 14 dias.
function backupHint() {
  const last = profile.lastBackup;
  const days = last ? daysBetween(last, today()) : null;
  if (last && days < 14) return `<small class="backup__hint">${icon.check(14)} ${fmtDate(last)}</small>`;
  return `<small class="backup__hint backup__hint--warn">${last ? `${icon.clock(14)} ${days} dias sem backup` : `${icon.clock(14)} Nenhum backup ainda`}</small>`;
}

// Mini gráfico de linha do peso (últimos registros).
function weightChart(weights) {
  const pts = weights.slice(-12);
  if (pts.length < 2) return '';
  const w = 300, h = 70, pad = 6;
  const ys = pts.map((p) => p.kg);
  const min = Math.min(...ys), max = Math.max(...ys), span = max - min || 1;
  const xy = pts.map((p, i) => [pad + (i * (w - pad * 2)) / (pts.length - 1), h - pad - ((p.kg - min) / span) * (h - pad * 2)]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return `<svg class="weight-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Evolução do peso: de ${fmtNum(ys[0])} para ${fmtNum(ys[ys.length - 1])} kg">
    <path d="${d}" fill="none" stroke="var(--green-d)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${xy.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="var(--green-d)"/>`).join('')}
  </svg>`;
}

// Seletor de dias da semana (botões S T Q Q S S D).
function dayPicker(selected, labelId, target = 'draft') {
  return `<div class="days" role="group" aria-labelledby="${labelId}">
    ${WEEKDAYS.map((w) => `<button type="button" class="day" aria-pressed="${selected.includes(w.d)}" data-action="toggle-day" data-d="${w.d}" data-target="${target}" aria-label="${w.name}"><span>${w.name.slice(0, 3)}</span></button>`).join('')}
  </div>`;
}

// Faixa da semana atual: treinou (✓), dia marcado, folga e hoje.
function weekStrip(doneDates) {
  const ws = weekStart();
  const days = trainingDays();
  const t = today();
  return `<ol class="week" aria-label="Semana atual">
    ${WEEKDAYS.map((w, i) => {
      const d = new Date(`${ws}T12:00:00`); d.setDate(d.getDate() + i);
      const iso = d.toLocaleDateString('sv-SE');
      const done = doneDates.has(iso);
      const planned = days.includes(w.d);
      const cls = done ? 'week__day--done' : planned ? (iso < t ? 'week__day--missed' : 'week__day--planned') : 'week__day--rest';
      const label = `${w.name}: ${done ? 'treinou' : planned ? (iso < t ? 'não treinou' : 'dia de treino') : 'folga'}`;
      return `<li class="week__day ${cls} ${iso === t ? 'week__day--today' : ''}" aria-label="${label}"><span class="week__dot">${done ? icon.check(14) : planned ? '' : '·'}</span><small>${w.short}</small></li>`;
    }).join('')}
  </ol>`;
}

function placeholder(route, title, text) {
  return `<section class="screen screen--nav">
    <h1 class="display" style="font-size:28px">${title}</h1>
    <div class="mascot-row">${mascot(110)}<p class="bubble">${esc(text)}</p></div>
    <div class="spacer"></div>
    ${bottomNav(route)}
  </section>`;
}

// ---------- Renderização e rotas ----------

function parseRoute() {
  const [name, param, extra] = location.hash.replace(/^#\/?/, '').split('/');
  return { name: name || (profile.goal ? 'trilha' : 'boas-vindas'), param, extra };
}

// ---------- Animações ----------

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI_COLORS = ['#1F9D55', '#D63A2A', '#F2B705', '#3A8FD9', '#FFFFFF', '#E8731A'];

// Chuva de confete por cima de tudo (fica fora do #app para não sumir quando a tela re-renderiza).
function confetti(count = 60) {
  if (reducedMotion()) return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = Array.from({ length: count }, () => {
    const x = Math.random() * 100;
    const dx = (Math.random() - 0.5) * 60;
    const r = Math.round(Math.random() * 720 - 360);
    const delay = Math.random() * 0.25;
    const dur = 1.4 + Math.random() * 1.1;
    const c = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    const shape = Math.random() > 0.5 ? '50%' : '2px';
    return `<i style="--x:${x}vw;--dx:${dx}vw;--r:${r}deg;--c:${c};--d:${delay}s;--t:${dur}s;--br:${shape}"></i>`;
  }).join('');
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3000);
}

// Exercício concluído: só uma faixa no topo, que some sozinha e não bloqueia o toque.
function celebrateExercise() {
  if (!session) return;
  const ex = exercises[session.items[session.exIndex].id];
  const xp = session.sets.filter((x) => x.done).length * rules.xpPerSet;
  document.querySelector('.done-toast')?.remove();
  const el = document.createElement('div');
  el.className = 'done-toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon.check(18)}<span>${esc(ex.name)}</span><b>+${xp} XP</b>`;
  document.body.appendChild(el);
  beep(880, 0.12, 0); beep(1175, 0.2, 0.12);
  setTimeout(() => el.remove(), 2200);
}

// O Treinitto aparece no canto, comemora e some. Não recebe toque e não atrasa a próxima série.
function react(anim) {
  document.querySelector('.reacao')?.remove();
  if (reducedMotion()) return;
  anim = reacao(anim);
  const el = document.createElement('div');
  el.className = 'reacao';
  el.dataset.anim = anim;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = reactionSvg(anim, myAvatar());
  document.body.appendChild(el);
  animate();
  const ms = Math.min(duration(anim), 2600);
  setTimeout(() => el.classList.add('reacao--fim'), ms - 200);
  setTimeout(() => el.remove(), ms);
}

let corDoTopo = '#FFF8EE';
// A abertura (js/abertura.js) avisa quando sai: a barra do alto volta à cor do app.
window.addEventListener('treinitto-abriu', () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', corDoTopo));
function applyTheme() {
  const t = profile.theme || 'auto';
  const dark = t === 'dark' || (t === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.style.fontSize = profile.bigText ? '112.5%' : '';
  corDoTopo = dark ? '#1A1714' : '#FFF8EE';
  if (!document.getElementById('abertura')) document.querySelector('meta[name=theme-color]')?.setAttribute('content', corDoTopo);
}
// Lembrete no calendário: um evento semanal em cada dia de treino (arquivo .ics).
async function downloadIcs() {
  const days = trainingDays();
  const code = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const time = (await pergunta('Que horas você costuma treinar?', 'Criar lembrete', { tipo: 'time', valor: '18:00' })) || '';
  const m = /^(\d{1,2}):?(\d{2})$/.exec(time);
  if (!m) return;
  const hh = m[1].padStart(2, '0'), mm = m[2];
  const evs = days.map((d) => {
    const dt = new Date(); const diff = (d - dt.getDay() + 7) % 7; dt.setDate(dt.getDate() + diff);
    const ymd = dt.toLocaleDateString('sv-SE').replace(/-/g, '');
    return ['BEGIN:VEVENT', `UID:treinitto-${d}@treinitto`, `DTSTAMP:${ymd}T000000`, `DTSTART:${ymd}T${hh}${mm}00`, 'DURATION:PT1H', `RRULE:FREQ=WEEKLY;BYDAY=${code[d]}`, 'SUMMARY:Treino (Treinitto)', 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Hora do treino', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Treinitto//PT', ...evs, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'treinitto-lembretes.ics';
  document.body.appendChild(a); a.click(); a.remove();
}

// Foto do treino em andamento (só dados, sem funções) para salvar no aparelho.
function persistSession() {
  if (!session) return;
  const { lesson, level, swapFor, detailFor, comoFor, adding, addQuery, creating, missingPick, restDoneFlash, popSet, ...rest } = session;
  data.saveSession({ ...rest, lessonId: lesson.id, levelId: level.id, onWorkout: parseRoute().name === 'treino', savedAt: Date.now() });
}

function restoreSession() {
  const snap = data.loadSession();
  // Treino com séries feitas nunca some sozinho em 12 h: fica guardado por até 3 dias, esperando você salvar.
  const age = snap ? Date.now() - snap.savedAt : 0;
  const hasDone = !!snap?.allSets?.some((sets) => sets.some((x) => x.done));
  // Treino com séries feitas nunca é apagado: parado há mais de 3 dias, vai para o histórico.
  if (!snap || (!hasDone && age > 12 * 3600 * 1000)) { data.clearSession(); return; }
  const base = newSession(snap.lessonId, snap.levelId);
  if (!base) { if (!hasDone) data.clearSession(); return; }
  const { lessonId, levelId, savedAt, onWorkout, ...rest } = snap;
  session = { ...base, ...rest, swapFor: null, detailFor: null, restDoneFlash: false };
  session.items = session.items.map(normItem);
  session.sets = session.allSets[session.exIndex];
  if (age > 12 * 3600 * 1000) session.staleDate = new Date(snap.startedAt || snap.savedAt).toLocaleDateString('sv-SE');
  if (age > 3 * 24 * 3600 * 1000) session.expired = true;
  // Descanso que estava rodando continua de onde parou (se ainda não acabou).
  const left = session.restEnd ? Math.ceil((session.restEnd - Date.now()) / 1000) : 0;
  session.restLeft = 0;
  if (left > 0 && session.sets.some((x) => !x.done)) startRest(left);
  return onWorkout;
}

let savingExpired = false;
async function saveExpired() {
  if (!session?.expired || savingExpired || data.authPending()) return;
  savingExpired = true;
  // Já foi salvo em outro aparelho? Então só descarta a cópia daqui.
  if (data.readWorkouts().some((w) => w.lessonId === session.lesson.id && session.startedAt && (w.at > session.startedAt || w.updatedAt > session.startedAt))) { session = null; data.clearSession(); }
  else await finishLesson({ auto: true });
  savingExpired = false;
  if (parseRoute().name === 'treino') go('trilha'); else render();
}

// Mantém a tela acesa durante o treino (quando o navegador permite).
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch { wakeLock = null; }
}

let voltaPara = null;        // treino feito aberto pela trilha: ao voltar, a trilha para nele
let trailTarget = false;     // pediu para ver o treino em andamento na trilha
function showInTrail() {
  trailTarget = false;
  const node = $app.querySelector(`.path [data-id="${session?.lesson.id}"], .wk-list [data-id="${session?.lesson.id}"]`);
  if (node) { node.scrollIntoView({ block: 'center', behavior: 'smooth' }); node.focus({ preventScroll: true }); }
  else if (session) go(`treino/${session.lesson.id}/${session.level.id}`);   // semana antiga, fora da trilha visível
}

// Troca de tela: o conteúdo novo aparece subindo de leve; a barra de baixo fica parada.
let shownScreen = null;
let goingBack = false;
function enterScreen() {
  // Dentro do treino o endereço não muda, mas lista e cada exercício são telas diferentes.
  const inside = parseRoute().name === 'treino' && session ? `${session.view}:${session.view === 'exercise' ? session.exIndex : ''}` : '';
  const screen = location.hash + inside;
  if (screen === shownScreen) return;   // redesenho da mesma tela não anima
  shownScreen = screen;
  const from = goingBack ? '-32px 0' : '0 10px';
  goingBack = false;
  if (reducedMotion()) return;
  for (const el of $app.querySelectorAll('.screen > :not(.bottom-nav, .resume-bar, .rest-overlay, .sheet, .sheet-backdrop)')) {
    el.animate?.([{ opacity: 0, translate: from }, { opacity: 1, translate: '0 0' }], { duration: 180, easing: 'ease-out' });
  }
}

// Janela ou descanso que vai fechar: uma cópia sem ações sai de cena por cima da tela já atualizada.
function leaveGhosts(html) {
  if (reducedMotion()) return;
  const parts = [['.sheet', 'class="sheet ', 'class="sheet"'], ['.sheet-backdrop', 'class="sheet-backdrop"'], ['.rest-overlay', 'class="rest-overlay"']];
  for (const [selector, ...marks] of parts) {
    const old = $app.querySelector(selector);
    if (!old || marks.some((m) => html.includes(m))) continue;
    const ghost = old.cloneNode(true);
    ghost.querySelectorAll('iframe').forEach((el) => el.remove());
    [ghost, ...ghost.querySelectorAll('*')].forEach((el) => { el.removeAttribute('id'); el.removeAttribute('data-action'); });
    ghost.classList.add('ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    document.body.appendChild(ghost);
    ghost.scrollTop = old.scrollTop;
    const to = selector === '.sheet' ? { translate: '0 100%' } : selector === '.rest-overlay' ? { opacity: 0, translate: '0 40px' } : { opacity: 0 };
    const anim = ghost.animate?.([{ opacity: 1, translate: '0 0' }, to], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    if (anim) anim.onfinish = () => ghost.remove();
    setTimeout(() => ghost.remove(), 400);
  }
}

function render() {
  const { name } = parseRoute();
  if (needsLogin() && name !== 'entrar') { go('entrar'); return; }
  const ask = name === 'trilha' && !parseRoute().param && !helpOpen && !picker ? popupSheet() : '';
  const own = name === 'perfil' && parseRoute().param === 'ajustes' ? settingSheet() : name === 'fichas' ? fichaSheet() : '';
  const html = (views[name] || views.trilha)() + (helpOpen ? helpSheet() : ask || own);
  leaveGhosts(html);
  const tabsAt = $app.querySelector('.shop-tabs')?.scrollLeft;
  $app.innerHTML = html;
  fillFotos();
  if (tabsAt) $app.querySelector('.shop-tabs')?.scrollTo(tabsAt, 0);
  animate();
  enterScreen();
  if (session) session.popSet = null;       // animação da série roda uma vez só
  persistSession();
  keepAwake(Boolean(session?.started) && name === 'treino');
  const sheet = $app.querySelector('.sheet');
  if (sheet && sheetWasOpen) $app.querySelectorAll('.sheet, .sheet-backdrop').forEach((el) => { el.style.animation = 'none'; });
  if (sheet) { if (!sheetWasOpen) sheet.focus({ preventScroll: true }); }
  else if (sheetWasOpen && lastOpener) {
    const q = `[data-action="${lastOpener.a}"]${lastOpener.id ? `[data-id="${lastOpener.id}"]` : ''}${lastOpener.i ? `[data-i="${lastOpener.i}"]` : ''}`;
    try { $app.querySelector(q)?.focus({ preventScroll: true }); } catch { /* seletor inválido */ }
  }
  sheetWasOpen = Boolean(sheet);
}

const trocaTreino = () => confirma('Descartar o treino em andamento?', `${lessonTitle(session.lesson)} ainda não foi salvo.`, 'Descartar e começar este', { perigo: true, nao: 'Continuar o que comecei' });
// A trilha em lista abre na semana atual; a anterior, se houver, fica logo acima.
let semanasAtras = 1;          // quantas semanas passadas a trilha mostra
let inicioDaTela = 0;
function paraInicio() {
  const agora = parseRoute().name === 'trilha' && $app.querySelector('.week-page--now');
  window.scrollTo(0, agora ? agora.offsetTop - agora.parentElement.firstElementChild.offsetTop : 0);
  inicioDaTela = window.scrollY;
}
async function onRoute(e) {
  const rolou = e?.manter && Math.abs(window.scrollY - inicioDaTela) > 8 ? window.scrollY : null;   // sincronizou com a pessoa no meio da tela
  const { name, param, extra } = parseRoute();
  closeShare();
  picker = null;
  fixing = null;
  if (name !== 'perfil' || param !== 'ajustes') setSheet = null;
  fsheet = null;
  if (session) session.comoFor = null;
  if (needsLogin() && name !== 'entrar') return go('entrar');

  if (name === 'treino') {
    // Sem nível na rota (link antigo) → volta para a trilha.
    if (!extra && !session) return go('trilha');
    const other = session && (session.lesson.id !== param || (extra && session.level.id !== extra));
    if (other && session.started) {
      const troca = await trocaTreino();
      if (troca === null) return;   // saiu da tela: a rota nova já cuida
      if (!troca && session) return go(`treino/${session.lesson.id}/${session.level.id}`);
    }
    if (!session || other) { stopRest(); session = newSession(param, extra); }
    if (!session) return go('trilha');
  }
  if (name === 'liga') { league = null; render(); league = await data.getLeague(profile); }
  if (name === 'trilha' && param) history = await data.getWorkouts();
  if (name === 'treinos' || name === 'perfil') { if (!history) render(); history = await data.getWorkouts(); }

  render();
  if (rolou !== null) { window.scrollTo(0, rolou); return; }
  paraInicio();
  ($app.querySelector('.sheet') || $app).focus({ preventScroll: true });
  // Na trilha, centraliza o treino da vez (útil quando já há unidades concluídas acima).
  if (name === 'trilha') {
    const node = $app.querySelector('.node--current');
    const visto = !param && voltaPara && $app.querySelector(`[data-action="open-lesson"][data-id="${voltaPara}"]`);
    if (visto) { visto.scrollIntoView({ block: 'center' }); visto.focus({ preventScroll: true }); }
    else if (node && node.getBoundingClientRect().top > window.innerHeight * 0.6) node.scrollIntoView({ block: 'center' });
    if (!param) voltaPara = null;
    if (trailTarget && !$app.querySelector('.sheet')) showInTrail();
  }
}

// ---------- Descanso ----------

// O descanso conta pelo relógio (hora de término), então não atrasa se o navegador pausar o timer.
function restOverlay(ex, sets, currentSet) {
  const next = sets[currentSet];
  const total = session.restTotal || session.restLeft;
  const p = Math.max(0, Math.min(1, session.restLeft / total));
  return `<div class="rest-overlay" role="timer" aria-label="Descanso">
    <div class="rest-overlay__card">
      <p class="rest-overlay__title">${icon.timer(26)} Descanse</p>
      <div class="rest-ring" id="rest-ring" style="--p:${p}">
        <div class="rest-ring__in"><span class="rest-ring__time" id="rest-time">${fmtRest(session.restLeft)}</span><span class="rest-ring__unit" id="rest-unit">${session.restLeft < 60 ? 'segundos' : 'min'}</span></div>
      </div>
      ${next ? `<p class="rest-overlay__next">Próxima: série ${currentSet + 1} · ${ex.increment ? fmtLoad(next.load, ex) + ' · ' : ''}${fmtReps(next.reps, ex)}</p>` : ''}
      <div class="rest-panel__ctrl">
        <button type="button" class="round-btn" data-action="rest-adjust" data-d="-15" aria-label="Menos 15 segundos">${icon.minus(18)}<small>15</small></button>
        <button type="button" class="btn btn--primary rest-overlay__go" data-action="skip-rest" aria-label="Pular descanso">${icon.playLine(22)} Bora</button>
        <button type="button" class="round-btn" data-action="rest-adjust" data-d="15" aria-label="Mais 15 segundos">${icon.plus(18)}<small>15</small></button>
      </div>
    </div>
  </div>`;
}
const fmtRest = (s) => (s < 60 ? String(s) : fmtTime(s));
function paintRest() {
  const t = document.getElementById('rest-time'); if (t) t.textContent = fmtRest(session.restLeft);
  const u = document.getElementById('rest-unit'); if (u) u.textContent = session.restLeft < 60 ? 'segundos' : 'min';
  const r = document.getElementById('rest-ring');
  if (r) r.style.setProperty('--p', Math.max(0, Math.min(1, session.restLeft / (session.restTotal || session.restLeft))));
  const bar = document.getElementById('rest-time-bar'); if (bar) bar.textContent = fmtTime(session.restLeft);
}

function startRest(seconds = session.items[session.exIndex]?.rest ?? 90, total = seconds) {
  clearInterval(restInterval);
  session.restTotal = total;
  session.restEnd = Date.now() + seconds * 1000;
  session.restLeft = seconds;
  restInterval = setInterval(tickRest, 250);
}

function tickRest() {
  if (!session) return stopRest();
  const left = Math.ceil((session.restEnd - Date.now()) / 1000);
  if (left === session.restLeft) return;
  session.restLeft = Math.max(0, left);
  if (session.restLeft <= 0) { stopRest(); restAlert(); render(); }
  else {
    paintRest();
    if (session.restLeft <= 3) beep(660, 0.08);   // contagem final
  }
}

// Precisa ser criado num toque (regra dos navegadores); depois toca sozinho.
function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { audioCtx = null; }
}

function beep(freq = 880, dur = 0.15, delay = 0) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.4, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function restAlert() {
  beep(880, 0.18, 0); beep(880, 0.18, 0.25); beep(1320, 0.35, 0.5);
  if (navigator.vibrate) navigator.vibrate([250, 120, 250]);
  session.restDoneFlash = true;
}

function stopRest() {
  clearInterval(restInterval);
  restInterval = null;
  if (session) { session.restLeft = 0; session.restEnd = null; }
}

// ---------- Ações ----------

const actions = {
  'pick-goal': (el) => { draft.goal = el.dataset.id; render(); },
  'auth-signup': () => doAuth('signup'),
  'auth-signout': async () => {
    if (!(await confirma('Sair da conta?', 'Seus dados continuam salvos na nuvem. Ao entrar de novo, tudo volta.', 'Sair'))) return;
    if (!(await data.signOutUser())) return;
    location.hash = '#/entrar';
    location.reload();
  },
  'auth-reset': async () => {
    const email = document.getElementById('auth-email')?.value.trim();
    if (email) authEmail = email;
    if (!email) { authMsg = 'Digite seu e-mail acima e toque de novo.'; return render(); }
    try { await data.resetPassword(email); authMsg = 'Enviei um e-mail para refazer a senha.'; } catch (err) { authMsg = authError(err); }
    render();
  },
  'sync-now': async () => {
    const r = await data.syncDown();
    if (r.changed) await adoptCloud();
    render();
  },
  'toggle-day': (el) => {
    const d = Number(el.dataset.d);
    const target = el.dataset.target === 'profile' ? profile.trainingDays : draft.trainingDays;
    const i = target.indexOf(d);
    if (i >= 0) { if (target.length > 1) target.splice(i, 1); } else target.push(d);
    target.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
    if (el.dataset.target === 'profile') { profile.daysPerWeek = target.length; ensureSplit(); data.saveProfile(profile); }
    render();
  },

  'week-move': (el) => {
    const { n, sp, keys } = weekKeys();
    const i = Number(el.dataset.i), j = i + Number(el.dataset.d);
    if (j < 0 || j >= keys.length) return;
    [keys[i], keys[j]] = [keys[j], keys[i]];
    profile.orders = (profile.orders || []).filter((e) => !(e.from === n && e.split === sp));
    profile.orders.push({ from: n, split: sp, keys });
    data.saveProfile(profile);
    render();
  },
  'week-reset': () => {
    const { n, sp } = weekKeys();
    profile.orders = (profile.orders || []).filter((e) => !(e.from === n && e.split === sp));
    // se houver uma ordem de semanas anteriores, uma entrada padrão a cancela daqui em diante
    if (orderAt(profile, n, sp)) profile.orders.push({ from: n, split: sp, keys: orderedSeq(sp, null).map((e) => e[0]) });
    data.saveProfile(profile);
    render();
  },

  'save-onboarding': async () => {
    profile.goal = draft.goal;
    profile.trainingDays = [...draft.trainingDays];
    profile.daysPerWeek = draft.trainingDays.length;
    ensureSplit();
    await data.saveProfile(profile);
    go(temMedida() ? 'trilha' : 'peso');
  },
  'medida-kg': (el) => { medida.kg = Math.min(300, Math.max(30, Math.round((medida.kg + Number(el.dataset.d)) * 10) / 10)); document.getElementById('medida-kg').value = typedNum(medida.kg); },
  'medida-nivel': (el) => { medida.nivel = el.dataset.id; render(); },
  'save-medida': async () => {
    if (!medida?.nivel) return;
    if (lastWeight()?.kg !== medida.kg) registraPeso(medida.kg);
    profile.nivelTreino = medida.nivel;
    delete profile.medidaDepois;
    medida = null;
    data.saveProfile(profile);
    if (parseRoute().name === 'peso') go('trilha'); else render();
  },
  'skip-medida': () => {
    profile.medidaDepois = today(); medida = null;
    data.saveProfile(profile);
    if (parseRoute().name === 'peso') go('trilha'); else render();
  },
  'set-nivel': (el) => { profile.nivelTreino = el.dataset.id; setSheet = null; data.saveProfile(profile); render(); },

  'shop-cat': (el) => {
    shop = { cat: el.dataset.cat, preview: null };
    render();
    // Aba nova começa do primeiro item, com o Treinitto e as abas ainda no alto.
    const top = $app.querySelector('.shop .topbar');
    if (top) window.scrollTo(0, Math.min(scrollY, top.offsetTop + top.offsetHeight));
    const tab = $app.querySelector('.shop-tab[aria-selected="true"]'), row = tab?.parentElement;
    row?.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  },
  'shop-item': async (el) => {
    const { cat, id } = el.dataset;
    const it = itemOf(cat, id);
    if (ownsItem(cat, it)) {                       // já é seu: veste na hora
      profile.avatar = { ...myAvatarBase(), [cat]: id };
      shop.preview = null;
      render();
      await data.saveProfile(profile);
    } else {                                      // ainda não é: prova
      shop.preview = { cat, id };
      render();
    }
  },
  'shop-cancel': () => { shop.preview = null; render(); },
  'shop-buy': async () => {
    const { cat, id } = shop.preview;
    const it = itemOf(cat, id);
    if (!it.price || (profile.coins || 0) < it.price) return;
    unlockAudio();
    profile.coins -= it.price;
    profile.avatarOwned = [...new Set([...(profile.avatarOwned || []), `${cat}:${id}`])];
    profile.avatar = { ...myAvatarBase(), [cat]: id };
    shop.preview = null;
    render();
    confetti(40);
    beep(880, 0.1); beep(1320, 0.18, 0.1);
    if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
    await data.saveProfile(profile);
  },

  'export-backup': async () => {
    const backup = await data.exportAll();
    const name = `treinitto-backup-${today()}.json`;
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const file = new File([blob], name, { type: 'application/json' });
    try {
      // No celular abre o compartilhar (Salvar em Arquivos, Drive, WhatsApp…). No computador, baixa o arquivo.
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Backup do Treinitto' });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;          // cancelou o compartilhar
      throw err;
    }
    profile.lastBackup = today();
    await data.saveProfile(profile);
    render();
  },

  'set-goal': async (el) => { profile.goal = el.dataset.id; setSheet = null; render(); await data.saveProfile(profile); },
  'open-setting': (el) => { setSheet = el.dataset.id; render(); },
  // O nome é salvo ao fechar a folha, por qualquer caminho (Salvar, X, fundo ou Esc).
  'close-setting': () => {
    const input = document.getElementById('set-name');
    const name = input ? input.value.trim() || 'Você' : null;
    setSheet = null;
    if (name !== null && name !== profile.name) { profile.name = name; data.saveProfile(profile); }
    render();
  },
  'set-home': (el) => { profile.homeView = el.dataset.id; setSheet = null; data.saveProfile(profile); render(); },
  'add-weight': async () => {
    const input = document.getElementById('weight-input');
    const kg = Number(String(input.value).replace(',', '.'));
    if (!kg || kg < 30 || kg > 300) { input.focus(); return; }
    registraPeso(kg);
    render();
    await data.saveProfile(profile);
  },

  'open-lesson': (el) => {
    // Treino já em andamento: vai direto para a lista de exercícios, sem escolher nível de novo.
    if (session?.started && session.lesson.id === el.dataset.id) return go(`treino/${session.lesson.id}/${session.level.id}`);
    const lesson = findLesson(el.dataset.id);
    if (lesson && workoutOf(lesson).fixed && !lastEntry(lesson.id)) return go(`treino/${lesson.id}/normal`);
    // Treino feito: abre as informações dele. Fazer o que faltou, adicionar ou refazer fica num botão de lá.
    const feito = lastEntry(el.dataset.id);
    if (feito) { voltaPara = el.dataset.id; return go(`trilha/${encodeURIComponent(data.entryKey(feito))}`); }
    picker = el.dataset.id; render();
  },
  'more-lesson': (el) => { picker = el.dataset.id; render(); },
  'close-picker': () => { picker = null; render(); },
  reopen: async (el) => {
    if (session?.started && !(await trocaTreino())) return;
    const next = reopenSession(el.dataset.id);
    if (!next) return;
    stopRest();
    session = next;
    session.adding = Boolean(el.dataset.add);
    persistSession();
    go(`treino/${session.lesson.id}/${session.level.id}`);
  },
  'ver-emblema': (el) => openBadge(el.dataset.id),
  'open-help': () => { helpOpen = true; render(); },
  'open-share': async (el) => {
    const w = workoutByKey(el.dataset.key);
    if (!w) return;
    el.disabled = true;
    try { await openShare(w); } catch (err) { console.error(err); avisa('Não deu para criar a imagem'); }
    el.disabled = false;
  },
  'close-share': () => { closeShare(); render(); },
  'share-set': async (el) => {
    const s = share, { formato, estilo } = el.dataset;
    if (!s) return;
    if (formato) s.formato = formato;
    if (estilo) s.estilo = estilo;
    const vez = s.vez = (s.vez || 0) + 1;
    try {
      const novo = await shareArt(s);
      if (share !== s || s.vez !== vez) { URL.revokeObjectURL(novo.url); return; }   // fechou ou tocou em outro
      URL.revokeObjectURL(s.url);
      Object.assign(s, novo);
      const top = $app.querySelector('.sheet')?.scrollTop;
      render();
      $app.querySelector('.sheet')?.scrollTo(0, top || 0);
    } catch (err) { console.error(err); avisa('Não deu para criar a imagem'); }
  },
  'send-share': async () => {
    if (!share) return;
    try {
      if (podeEnviar()) { await navigator.share({ files: [share.file] }); return; }
      const a = document.createElement('a'); a.href = share.url; a.download = share.file.name; document.body.appendChild(a); a.click(); a.remove();
    } catch (err) { if (err?.name !== 'AbortError') avisa('Não deu para enviar', 'Segure o dedo na imagem para salvar.'); }
  },
  'remove-foto': async (el) => {
    if (!(await confirma('Tirar a foto deste treino?', '', 'Tirar', { perigo: true }))) return;
    try { await fotos.tira(el.dataset.key); } catch (err) { console.error(err); avisa('Não deu para tirar a foto'); }
    render();
  },
  'close-help': () => { helpOpen = false; if (!profile.seenHelp) { profile.seenHelp = true; data.saveProfile(profile); } render(); },
  'delete-workout': async (el) => {
    const w = (history || [])[Number(el.dataset.i)], back = $app.querySelector('.topbar a')?.getAttribute('href');
    if (!w || !(await confirma(`Apagar este treino${fotos.mini(data.entryKey(w)) ? ' e a foto' : ''}?`, 'O XP e as cargas já aplicadas continuam.', 'Apagar', { perigo: true }))) return;
    await fotos.tira(data.entryKey(w)).catch((err) => console.warn(err));
    await data.deleteWorkout(w);
    history = await data.getWorkouts();
    if (back) location.hash = back; else render();
  },
  'fix-workout': (el) => { fixing = el.dataset.at; render(); },
  'cancel-fix': () => { fixing = null; render(); },
  'save-fix': (el) => saveFix(Number(el.dataset.i)),
  'set-theme': (el) => { profile.theme = el.dataset.id; applyTheme(); data.saveProfile(profile); render(); },
  'toggle-bigtext': () => { profile.bigText = !profile.bigText; applyTheme(); data.saveProfile(profile); render(); },
  'export-ics': () => downloadIcs(),
  'toggle-autorest': () => { profile.autoRest = !profile.autoRest; data.saveProfile(profile); render(); },

  load: (el) => {
    const exId = session.items[session.exIndex].id;
    const step = exercises[exId].increment;
    const set = session.sets.find((s) => !s.done);
    set.load = Math.max(0, set.load + step * Number(el.dataset.d));
    // carga ajustada vale para as séries seguintes também
    session.sets.forEach((s) => { if (!s.done) s.load = set.load; });
    refreshWarmup();
    render();
  },

  reps: (el) => {
    const set = session.sets.find((s) => !s.done);
    const step = exercises[session.items[session.exIndex].id].unit === 's' ? 5 : 1;   // segundos de 5 em 5; min e reps de 1 em 1
    set.reps = Math.max(0, set.reps + step * Number(el.dataset.d));
    render();
  },

  'complete-set': () => {
    unlockAudio();
    session.restDoneFlash = false;
    const set = session.sets.find((s) => !s.done);
    if (!set) return;
    set.done = true;
    session.xp += rules.xpPerSet;
    session.popSet = session.sets.indexOf(set);
    const finished = session.sets.every((x) => x.done);
    if (navigator.vibrate) navigator.vibrate(finished ? [60, 40, 120] : 30);
    if (!finished) react('serie');
    else {
      const result = { exerciseId: session.items[session.exIndex].id, sets: session.sets.map(({ load, reps }) => ({ load, reps })) };
      data.getWorkouts().then((list) => react(isNewRecord(result, list) ? 'recorde' : 'pronto'));
    }
    if (!finished) beep(990, 0.07);
    else setTimeout(() => celebrateExercise(), 250);
    stopRest();   // por padrão o descanso só começa no botão; com "automático" ligado, começa aqui
    if (profile.autoRest && !finished && session.items[session.exIndex].rest) startRest();
    render();
  },

  // Série a mais neste treino: começa com a carga e as repetições da última.
  'add-set': () => {
    const { load, reps } = session.sets[session.sets.length - 1];
    session.sets.push({ load, reps, done: false });
    session.popSet = null;
    session.restDoneFlash = false;
    render();
  },
  'remove-set': () => {
    if (session.sets.length <= session.items[session.exIndex].sets || session.sets[session.sets.length - 1].done) return;
    session.sets.pop();
    render();
  },

  'start-rest': () => {
    unlockAudio();
    const rest = session.items[session.exIndex].rest;
    if (rest) { startRest(); render(); }
  },

  'undo-set': () => {
    const done = session.sets.filter((x) => x.done);
    if (!done.length) return;
    done[done.length - 1].done = false;
    session.xp = Math.max(0, session.xp - rules.xpPerSet);
    session.restDoneFlash = false;
    stopRest();
    render();
  },
  'skip-rest': () => { stopRest(); session.restDoneFlash = false; render(); },

  'rest-adjust': (el) => {
    const left = Math.max(5, session.restLeft + Number(el.dataset.d));
    startRest(left, Math.max(left, (session.restTotal || left) + Number(el.dataset.d)));
    paintRest();
    persistSession();
  },
  warmup: (el) => {
    unlockAudio();
    const st = session.warmup.sets[Number(el.dataset.i)];
    st.done = !st.done;
    render();
  },
  'open-como': (el) => { session.comoFor = Number(el.dataset.i); render(); },
  'close-como': () => { session.comoFor = null; render(); },
  'toggle-media': () => { session.mediaFor = session.mediaFor === session.exIndex ? null : session.exIndex; render(); },
  'toggle-warm': () => { session.warmFor = session.warmFor === session.exIndex ? null : session.exIndex; render(); },
  'open-swap': (el) => { closeSwap(); session.swapFor = Number(el.dataset.i); session.detailFor = null; render(); },
  'close-swap': () => { closeSwap(); render(); },
  'open-add': () => { session.adding = true; session.creating = false; session.addQuery = ''; session.detailFor = null; render(); },
  'open-cardio': () => { session.adding = 'cardio'; session.creating = false; session.addQuery = ''; session.detailFor = null; render(); },
  'cardio-min': (el) => {
    profile.cardioMin = Math.min(120, Math.max(5, cardioMin() + Number(el.dataset.d)));
    data.saveProfile(profile);
    const top = $app.querySelector('.add-list')?.scrollTop;
    render();
    $app.querySelector('.add-list')?.scrollTo(0, top || 0);
  },
  'do-cardio': (el) => { addExercise(el.dataset.id, cardioMin()); render(); },
  'close-add': () => { session.adding = false; session.creating = false; render(); },
  'open-create': () => { if (fsheet) fsheet.creating = true; else session.creating = true; render(); },
  'close-create': () => { if (fsheet) fsheet.creating = false; else session.creating = false; render(); },
  'do-add': (el) => { addExercise(el.dataset.id); render(); },
  'do-swap': (el) => { pickSwap(el.dataset.id); render(); },
  // "Não tem na minha academia": a mesma lista passa a escolher o substituto fixo.
  'mark-unavailable': () => { session.missingPick = true; render(); },
  'remove-ex': async (el) => { await removeExercise(Number(el.dataset.i)); render(); },
  'skip-ex': (el) => {
    const i = Number(el.dataset.i);
    session.status[i] = 'skipped';
    session.detailFor = null;
    if (session.view === 'exercise' && i === session.exIndex) {
      stopRest();
      const nx = nextPending(i);
      if (nx >= 0) { goToExercise(nx); return; }
      session.view = 'list';
    }
    render();
  },
  'unmark-unavailable': (el) => {
    const u = { ...(profile.unavailable || {}) };
    delete u[el.dataset.id];
    profile.unavailable = u;
    if (profile.substitutes) delete profile.substitutes[el.dataset.id];
    data.saveProfile(profile); render();
  },

  'start-workout': () => {
    unlockAudio();
    const first = session.status.indexOf('pending');
    if (first >= 0) goToExercise(first);
  },
  'open-list': () => { session.view = 'list'; render(); window.scrollTo(0, 0); },
  'toggle-skip': (el) => {
    const i = Number(el.dataset.i);
    session.status[i] = session.status[i] === 'skipped' ? 'pending' : 'skipped';
    if (i === session.exIndex) stopRest();
    render();
  },
  'go-exercise': (el) => {
    const i = Number(el.dataset.i);
    if (session.status[i] === 'skipped') session.status[i] = 'pending';
    session.detailFor = null;
    goToExercise(i);
  },
  'media-tab': (el) => {
    const box = el.closest('.media');
    const tab = el.dataset.tab;
    box.dataset.tab = tab;
    box.querySelectorAll('.media__tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    try { localStorage.setItem(MEDIA_KEY, tab); } catch {}
    const yt = box.querySelector('.yt');
    if (tab === 'foto' && yt && yt.dataset.state === 'playing') { yt.dataset.state = 'paused'; delete yt.dataset.shown; ytCommand(yt, 'pauseVideo'); }
  },
  'yt-toggle': (el) => {
    const box = el.closest('.yt');
    const playing = box.dataset.state === 'playing';
    box.dataset.state = playing ? 'paused' : 'playing';
    if (playing) delete box.dataset.shown; else requestAnimationFrame(() => { box.dataset.shown = '1'; });
    ytCommand(box, playing ? 'pauseVideo' : 'playVideo');
  },
  'move-later': (el) => {
    const i = Number(el.dataset.i), n = session.items.length;
    if (i >= n - 1) return;
    const toEnd = (arr) => arr.push(arr.splice(i, 1)[0]);
    toEnd(session.items); toEnd(session.allSets); toEnd(session.status);
    const remap = (k) => (k === i ? n - 1 : k > i ? k - 1 : k);
    session.exIndex = remap(session.exIndex);
    session.sets = session.allSets[session.exIndex];
    if (session.warmup) session.warmup.index = remap(session.warmup.index);
    if (session.view === 'exercise') { const nx = session.status[i] === 'pending' ? i : nextPending(i); if (nx >= 0) { goToExercise(nx); return; } }
    render();
  },
  // Check rápido na lista: marca o exercício como feito, sem cronômetro de descanso.
  // Marca todos os exercícios pendentes como feitos (sem cronômetro).
  'mark-all-done': async () => {
    if (!(await confirma('Marcar tudo como feito?', '', 'Marcar tudo')) || !session) return;
    session.items.forEach((_, i) => { if (session.status[i] === 'pending') markDone(i); });
    ensureStarted();
    render();
  },
  'mark-ex-done': (el) => {
    const i = Number(el.dataset.i);
    ensureStarted();
    markDone(i);
    if (i === session.exIndex) stopRest();
    if (navigator.vibrate) navigator.vibrate(30);
    render();
  },
  'undo-ex-done': (el) => {
    const i = Number(el.dataset.i);
    const n = session.allSets[i].filter((x) => x.done).length;
    session.allSets[i].forEach((st) => { st.done = false; });
    session.xp = Math.max(0, session.xp - n * rules.xpPerSet);
    session.status[i] = 'pending';
    render();
  },
  'show-in-trail': () => {
    if (parseRoute().name === 'trilha') showInTrail();
    else { trailTarget = true; go('trilha'); }
  },
  'toggle-home': () => { profile.homeView = profile.homeView === 'trail' ? 'list' : 'trail'; data.saveProfile(profile); render(); },
  'ask-week': () => { weekAsked = true; render(); },
  'more-weeks': () => {
    // Abre mais uma semana acima sem tirar do lugar o que está na tela.
    const antes = document.documentElement.scrollHeight, y = window.scrollY;
    semanasAtras += 1;
    render();
    window.scrollTo(0, y + document.documentElement.scrollHeight - antes);
  },
  'close-week': () => {
    const { missing } = weekState();
    closedWeek = currentUnitN();
    profile.skippedLessons = [...new Set([...(profile.skippedLessons || []), ...missing])];
    profile.weekAsked = lastSunday();
    weekAsked = false;
    data.saveProfile(profile); render(); paraInicio();
  },
  'skip-week': async () => {
    const n = currentUnitN(), { missing } = weekState();
    const texto = `${missing.length > 1 ? `Os ${missing.length} treinos que faltam na semana ${n} ficam como pulados` : `O treino que falta na semana ${n} fica como pulado`}. Dá para voltar depois.`;
    if (await confirma(`Pular para a semana ${n + 1}?`, texto, 'Pular semana') && currentUnitN() === n) actions['close-week']();
  },
  // Só os pulados voltam a ficar pendentes; nada do que foi feito muda.
  'back-week': async (el) => {
    const n = Number(el.dataset.n), k = puladosDe(n).length;
    if (!(await confirma(`Voltar para a semana ${n}?`, `${k > 1 ? `Os ${k} treinos pulados voltam` : 'O treino pulado volta'} para a sua vez. O que você já fez continua salvo.`, 'Voltar'))) return;
    const volta = new Set(puladosDe(n));
    profile.skippedLessons = (profile.skippedLessons || []).filter((id) => !volta.has(id));
    closedWeek = null;
    data.saveProfile(profile); render(); paraInicio();
  },
  'week-no': () => {
    profile.weekAsked = lastSunday();
    weekAsked = false;
    data.saveProfile(profile); render();
  },
  'close-popup': () => {
    const tipo = currentPopup();
    if (tipo === 'medida') return actions['skip-medida']();
    if (tipo === 'stale') staleHidden = true;
    else { weekHidden = true; weekAsked = false; }
    render();
  },
  'save-stale': async () => { await finishLesson(); },
  'start-deload': () => {
    profile.deload = { unit: currentUnitN() };
    profile.lastDeloadUnit = currentUnitN();
    data.saveProfile(profile); render();
  },
  'skip-deload': () => {
    profile.lastDeloadUnit = currentUnitN() - 3;   // pergunta de novo em ~3 semanas
    data.saveProfile(profile); render();
  },
  'open-detail': (el) => { session.comoFor = null; session.detailFor = Number(el.dataset.i); render(); },
  'close-detail': () => { session.detailFor = null; render(); },
  'back-to-workout': () => {
    if (session.status[session.exIndex] === 'pending') { session.view = 'exercise'; render(); window.scrollTo(0, 0); return; }
    const nx = nextPending(session.exIndex);
    if (nx >= 0) goToExercise(nx);
  },
  'finish-now': async () => {
    if (session.status.some((st, i) => st === 'pending' && !allSetsDone(i)) && (!(await confirma('Finalizar o treino agora?', 'Os exercícios que faltam ficam como pulados.', 'Finalizar', { nao: 'Continuar treinando' })) || !session)) return;
    await finishLesson();
  },

  'next-exercise': async () => {
    session.status[session.exIndex] = 'done';
    const nx = nextPending(session.exIndex);
    if (nx >= 0) return goToExercise(nx);
    await finishLesson();
  },

  // Volta para a trilha mantendo o treino salvo (só descarta se nem começou).
  leave: () => {
    if (!session.started && !anySetDone()) { session = null; data.clearSession(); }
    else { session.view = 'list'; persistSession(); }   // ao voltar, abre a lista para escolher o exercício
    go('trilha');
  },

  'skip-lesson': async () => {
    const { id } = session.lesson, n = currentUnitN();
    if (!(await confirma(`Pular ${lessonTitle(session.lesson)}?`, 'Fica marcado como pulado. Dá para fazer depois.', 'Pular treino')) || session?.lesson.id !== id || anySetDone()) return;
    profile.skippedLessons = [...new Set([...(profile.skippedLessons || []), id])];
    if (currentUnitN() > n) closedWeek = n;
    data.saveProfile(profile);
    actions.quit();
  },
  'unskip-lesson': () => {
    profile.skippedLessons = (profile.skippedLessons || []).filter((x) => x !== session.lesson.id);
    data.saveProfile(profile); render();
  },
  quit: async () => {
    if (anySetDone() && !(await confirma('Descartar este treino?', 'As séries feitas hoje não serão salvas.', 'Descartar', { perigo: true }))) return;
    session = null;
    data.clearSession();
    stopRest();
    go('trilha');
  }
};

function collectResults(s) {
  // Só entram exercícios com pelo menos 1 série feita. Carga sobe só se fez todas as séries com todas as reps.
  s.results = [];
  s.items.forEach((item, i) => {
    const sets = s.allSets[i];
    const done = sets.filter((x) => x.done);
    if (!done.length) return;
    const load = nextLoad(item, sets);
    s.results.push({ exerciseId: item.id, sets: done.map(({ load: l, reps }) => ({ load: l, reps })), added: item.added, def: exercises[item.id].custom ? exercises[item.id] : undefined, nextLoad: s.deload ? (profile.loads[item.id] ?? sets[0].load) : load, up: !s.deload && gain(sets[0].load, load, exercises[item.id]) > 0, down: !s.deload && gain(sets[0].load, load, exercises[item.id]) < 0, missed: !item.partial && failedMin(item, sets) });
  });
}
// Previstos que ficaram sem nenhuma série (os adicionados não contam).
const notDone = (s) => s.items.filter((it) => !it.added && !s.results.some((r) => r.exerciseId === it.id));
// Cargas do próximo treino, guardadas por exercício.
function applyLoads(s, date) {
  profile.lastSets = profile.lastSets || {};
  s.results.forEach((r) => {
    if (profile.lastSets[r.exerciseId]?.date > date) return;   // já tem dado mais novo (outro aparelho)
    profile.loads[r.exerciseId] = r.nextLoad;
    profile.lastSets[r.exerciseId] = { date, sets: r.sets };
    if (!s.deload) { profile.misses = profile.misses || {}; profile.misses[r.exerciseId] = r.missed && !r.down ? (profile.misses[r.exerciseId] || 0) + 1 : 0; }
  });
}

// Grava no perfil as conquistas já alcançadas (ficam para sempre) e devolve as que entraram agora.
function recordBadges(list, date) {
  const fresh = achievements(profile, list, exercises, unitsDone()).filter((b) => b.done && !profile.badges?.[b.id]);
  if (fresh.length) profile.badges = { ...(profile.badges || {}), ...Object.fromEntries(fresh.map((b) => [b.id, date ? { date } : {}])) };
  return fresh;
}

// Salva o que faltava dentro do registro original: sem bônus de treino, sem mexer na sequência.
async function finishMissing({ auto = false } = {}) {
  const s = session;
  const date = s.staleDate || today();
  stopRest();
  collectResults(s);
  const prevHistory = await data.getWorkouts();
  const old = prevHistory.find((w) => w.at === s.reopen.at);
  const added = old?.extras?.includes(s.startedAt) ? [] : s.results;   // já salvo em outro aparelho
  if (!added.length) { session = null; data.clearSession(); if (!auto) go('trilha'); return; }
  const lvBefore = levelInfo(profile.xp);
  recordBadges(prevHistory);   // o que já estava ganho não conta como novo
  applyLoads(s, date);
  const earned = added.reduce((t, r) => t + r.sets.length, 0) * rules.xpPerSet;
  const missing = notDone(s);
  // Exercício repetido vira um só no histórico, com todas as séries.
  const results = (old?.results || []).map((r) => ({ ...r }));
  added.forEach((r) => {
    const same = results.find((x) => x.exerciseId === r.exerciseId);
    if (same) Object.assign(same, { sets: [...same.sets, ...r.sets], nextLoad: r.nextLoad, up: r.up, down: r.down });
    else results.push(r);
  });

  const plan = planFor(s.lesson, s.level.id);
  const plannedSets = plan.reduce((t, it) => t + it.sets, 0);
  const doneSets = results.filter((r) => !r.added).reduce((t, r) => t + Math.min(r.sets.length, plan.find((it) => it.id === r.exerciseId)?.sets ?? r.sets.length), 0);
  const stars = Math.max(ratingFor(Math.min(doneSets, plannedSets), plannedSets), (profile.lessonStars || {})[s.lesson.id] || 0);
  profile.lessonStars = { ...(profile.lessonStars || {}), [s.lesson.id]: stars };
  profile.xp += earned;
  if (date >= (profile.weekStart || '')) profile.weeklyXp += earned;

  lastResult = {
    stars, weekDone: null, title: `${lessonTitle(s.lesson)} (${s.level.name})`, xp: earned, skipped: missing.length, streak: profile.streak,
    loads: added.filter((r) => exercises[r.exerciseId].increment)
      .map((r) => ({ name: exercises[r.exerciseId].name, load: r.nextLoad, up: r.up, down: r.down, ex: exercises[r.exerciseId], pr: isNewRecord(r, prevHistory) }))
  };
  const minutes = s.startedAt && !s.staleDate ? Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)) : 0;
  const entry = old
    ? { ...old, extras: [...(old.extras || []), s.startedAt], results, missing, skipped: missing.length, xp: (old.xp || 0) + earned, minutes: old.minutes ? old.minutes + minutes : old.minutes }
    : { lessonId: s.lesson.id, workout: s.lesson.workout, title: lessonTitle(s.lesson), level: s.level.id, date, minutes: minutes || null, xp: earned, skipped: missing.length, missing, results };

  Object.assign(lastResult, { minutes: minutes || null, sets: setCount(added), volume: liftedKg(added) });

  session = null;
  data.clearSession();
  if (old) await data.updateWorkout(entry); else await data.logWorkout(entry);
  lastResult.key = data.entryKey(entry);
  history = await data.getWorkouts();

  const lvAfter = levelInfo(profile.xp);
  if (lvAfter.level > lvBefore.level) {
    lastResult.levelUp = { level: lvAfter.level, title: lvAfter.title, evolved: lvAfter.stage > lvBefore.stage, stageName: STAGES[lvAfter.stage - 1].name };
  }
  lastResult.newBadges = recordBadges(history, date);
  const coins = added.reduce((t, r) => t + r.sets.length, 0) + (lastResult.levelUp ? 30 : 0) + lastResult.newBadges.length * 20;
  profile.coins = (profile.coins || 0) + coins;
  lastResult.coins = coins;
  if (lastResult.levelUp?.evolved) profile.avatar = { ...myAvatarBase(), ...stageDiff(lvBefore.stage, lvAfter.stage) };
  await data.saveProfile(profile);
  if (auto) return;
  go('concluido');
  celebrate(lastResult.newBadges, 50);
}

async function finishLesson({ auto = false } = {}) {
  if (session.reopen) return finishMissing({ auto });
  const s = session;
  const date = s.staleDate || today();           // treino esquecido vale na data em que foi feito
  stopRest();
  const earned = s.xp + rules.xpLessonBonus;
  // Para comparar depois: nível e conquistas antes deste treino.
  const prevHistory = await data.getWorkouts();
  const lvBefore = levelInfo(profile.xp);
  recordBadges(prevHistory);   // o que já estava ganho não conta como novo

  collectResults(s);
  const missing = notDone(s);
  const skipped = missing.length;
  applyLoads(s, date);
  // Série ou exercício a mais não compensa o que ficou de fora. (Treino só com adicionados: conta eles.)
  const counted = s.items.some((it) => !it.added) ? (it) => !it.added : () => true;
  const plannedSets = s.items.reduce((t, it) => t + (counted(it) ? it.sets : 0), 0);
  const doneSets = s.allSets.reduce((t, sets, i) => t + (counted(s.items[i]) ? Math.min(s.items[i].sets, sets.filter((x) => x.done).length) : 0), 0);
  const stars = ratingFor(doneSets, plannedSets);
  const weekBefore = currentUnitN();
  if (!s.lesson.free) {
    profile.lessonStars = { ...(profile.lessonStars || {}), [s.lesson.id]: Math.max(stars, (profile.lessonStars || {})[s.lesson.id] || 0) };
    if (!profile.completedLessons.includes(s.lesson.id)) profile.completedLessons.push(s.lesson.id);
  }
  if (profile.skippedLessons) profile.skippedLessons = profile.skippedLessons.filter((id) => id !== s.lesson.id);
  profile.xp += earned;
  if (date >= (profile.weekStart || '')) profile.weeklyXp += earned;
  // Abrir o app dias depois pode ter zerado a sequência antes deste treino ser salvo: devolve e recalcula.
  if (s.staleDate && date >= (profile.lastWorkoutDate || '') && streakOnOpen !== null) profile.streak = streakOnOpen;
  applyStreak(date);
  refreshWeekAndStreak();

  lastResult = {
    stars,
    weekDone: currentUnitN() > weekBefore ? weekBefore : null,
    title: `${lessonTitle(s.lesson)} (${s.level.name})`,
    xp: earned,
    skipped,
    streak: profile.streak,
    loads: s.results
      .filter((r) => exercises[r.exerciseId].increment)
      .map((r) => ({ name: exercises[r.exerciseId].name, load: r.nextLoad, up: r.up, down: r.down, ex: exercises[r.exerciseId], pr: isNewRecord(r, prevHistory) }))
  };

  session = null;
  data.clearSession();
  await data.saveProfile(profile);
  const minutes = s.startedAt ? Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)) : null;
  const entry = {
    lessonId: s.lesson.id, workout: s.lesson.workout, title: lessonTitle(s.lesson),
    level: s.level.id, date, minutes: s.staleDate ? null : minutes, xp: earned, skipped, results: s.results, missing
  };
  Object.assign(lastResult, { minutes: entry.minutes, sets: setCount(s.results), volume: liftedKg(s.results) });
  await data.logWorkout(entry);
  lastResult.key = data.entryKey(entry);
  history = [entry, ...prevHistory];

  const lvAfter = levelInfo(profile.xp);
  if (lvAfter.level > lvBefore.level) {
    lastResult.levelUp = { level: lvAfter.level, title: lvAfter.title, evolved: lvAfter.stage > lvBefore.stage, stageName: STAGES[lvAfter.stage - 1].name };
  }
  lastResult.newBadges = recordBadges(history, date);
  // Moedas: 1 por série + 10 por treino + 30 por nível novo + 20 por conquista.
  const setsDone = s.results.reduce((t, r) => t + r.sets.length, 0);
  const coins = setsDone + 10 + (lastResult.levelUp ? 30 : 0) + lastResult.newBadges.length * 20;
  profile.coins = (profile.coins || 0) + coins;
  lastResult.coins = coins;
  // Evoluiu? Já veste o item novo da fase.
  if (lastResult.levelUp?.evolved) profile.avatar = { ...myAvatarBase(), ...stageDiff(lvBefore.stage, lvAfter.stage) };
  await data.saveProfile(profile);
  if (auto) return;
  go('concluido');
  celebrate(lastResult.newBadges, lastResult.levelUp ? 90 : 50);
}

// Arrastar para a direita volta, como nos apps de celular. Faz o mesmo que o botão "voltar" do topo.
// Na lista de exercícios, arrastar a linha continua pulando: ali o voltar começa na borda esquerda.
const EDGE = 32;
const backButton = () => ($app.querySelector('.sheet, .rest-overlay') ? null
  : $app.querySelector('.topbar a.icon-btn, .topbar [data-action="open-list"], .topbar [data-action="leave"]'));
let back = null;
const backParts = () => $app.querySelectorAll('.screen > :not(.bottom-nav, .resume-bar)');
const moveBack = (dx) => backParts().forEach((el) => { el.style.translate = dx ? `${dx}px 0` : ''; });
$app.addEventListener('pointerdown', (e) => {
  back = null;
  if (!e.isPrimary || !backButton()) return;
  if (e.clientX > EDGE && e.target.closest('.wl__row, input, select, textarea, .media, .yt')) return;
  back = { x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId };
});
$app.addEventListener('pointermove', (e) => {
  if (!back || e.pointerId !== back.id) return;
  const dx = e.clientX - back.x, dy = e.clientY - back.y;
  if (!back.on) {
    if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) back = null;
    else if (dx < -12) back = null;
    else if (dx > 14 && dx > Math.abs(dy) * 1.5) back.on = true;
    else return;
    if (!back) return;
    try { $app.setPointerCapture(e.pointerId); } catch {}
  }
  back.dx = Math.max(0, dx);
  moveBack(back.dx * 0.6);
});
const endBack = (e) => {
  if (!back || e.pointerId !== back.id) return;
  const { dx, on } = back;
  back = null;
  if (!on) return;
  justDragged = true;
  setTimeout(() => { justDragged = false; }, 300);
  const go = e.type === 'pointerup' && dx > 80 && backButton();
  if (!go) {
    backParts().forEach((el) => el.animate?.([{ translate: el.style.translate || '0 0' }, { translate: '0 0' }], { duration: 160, easing: 'ease-out' }));
    moveBack(0);
    return;
  }
  goingBack = true;
  justDragged = false;
  go.click();
  justDragged = true;
};
$app.addEventListener('pointerup', endBack);
$app.addEventListener('pointercancel', endBack);

// Arrastar o exercício na lista: → pula (ou inclui de volta), ← troca.
let drag = null;
let justDragged = false;
$app.addEventListener('pointerdown', (e) => {
  const row = e.target.closest('.wl__row');
  if (!row || row.dataset.swipe === 'none' || e.target.closest('.ex-row__check') || e.clientX <= EDGE) return;
  drag = { row, card: row.querySelector('.wl__item'), x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId };
});
$app.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on) {
    if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) { if (Math.abs(dy) > 12) drag = null; return; }
    drag.on = true;
    drag.card.style.transition = 'none';
    try { drag.row.setPointerCapture(e.pointerId); } catch {}
  }
  const canLeft = drag.row.dataset.swipe === 'both';
  drag.dx = Math.max(canLeft ? -130 : 0, Math.min(130, dx));
  drag.card.style.transform = `translateX(${drag.dx}px)`;
  drag.row.classList.toggle('wl__row--right', drag.dx > 0);
  drag.row.classList.toggle('wl__row--left', drag.dx < 0);
  drag.row.classList.toggle('wl__row--ready', Math.abs(drag.dx) > 80);
});
const endDrag = () => {
  if (!drag) return;
  const { row, card, dx, on } = drag;
  drag = null;
  if (!on) return;
  justDragged = true;
  setTimeout(() => { justDragged = false; }, 300);
  card.style.transition = 'transform .18s ease';
  card.style.transform = '';
  row.classList.remove('wl__row--right', 'wl__row--left', 'wl__row--ready');
  const i = Number(row.dataset.i);
  if (dx > 80) actions[session.items[i].added ? 'remove-ex' : 'toggle-skip']({ dataset: { i } });
  else if (dx < -80) actions['open-swap']({ dataset: { i } });
};
$app.addEventListener('pointerup', endDrag);
$app.addEventListener('pointercancel', endDrag);
$app.addEventListener('click', (e) => {
  if (justDragged) { e.stopPropagation(); e.preventDefault(); return; }
}, true);

Object.assign(actions, fichaActions);

$app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el && !el.closest('.sheet--set') && !/^(close-|do-|mark-|undo-)/.test(el.dataset.action)) lastOpener = { a: el.dataset.action, id: el.dataset.id, i: el.dataset.i };
  if (!el || !actions[el.dataset.action]) return;
  actions[el.dataset.action](el);
});

$app.addEventListener('submit', (e) => {
  if (e.target.dataset.form === 'custom') { e.preventDefault(); createExercise(e.target); return; }
  if (e.target.dataset.form === 'auth') { e.preventDefault(); doAuth('signin'); }
});

// Digitar a carga: vale enquanto digita, sem redesenhar a tela (senão o toque em "Concluir série" se perderia).
function setTypedLoad(kg) {
  session.sets.forEach((st) => { if (!st.done) st.load = kg; });
  // as séries seguintes mostram o novo peso
  $app.querySelectorAll('.set:not(.set--done):not(.set--current) > span:nth-child(2)').forEach((el) => { el.textContent = fmtNum(kg); });
  refreshWarmup();
  persistSession();
}
const kgNow = () => session.sets.find((st) => !st.done)?.load;
const parseKg = (text) => (/^\d{1,4}([.,]\d{0,2})?$/.test(text.trim()) ? Number(text.trim().replace(',', '.')) : null);

$app.addEventListener('focusin', (e) => {
  const el = e.target;
  if (!el.dataset.kg || !session) return;
  el.dataset.before = kgNow();
  setTimeout(() => el.select(), 0);
});
$app.addEventListener('input', (e) => {
  if (e.target.dataset.search !== undefined && (session || fsheet)) return filterList(e.target.value);
  if (e.target.id === 'medida-kg' && medida) { const n = parseKg(e.target.value); if (n >= 30 && n <= 300) medida.kg = n; return; }
  const v = e.target.dataset.kg && session ? parseKg(e.target.value) : null;
  if (v !== null) setTypedLoad(v);
});
$app.addEventListener('focusout', (e) => {
  const el = e.target;
  if (el.id === 'medida-kg' && medida) { el.value = typedNum(medida.kg); return; }
  if (!el.dataset.kg || !session || !el.isConnected) return;
  // Campo apagado ou inválido: volta ao peso de antes.
  if (parseKg(el.value) === null) setTypedLoad(Number(el.dataset.before));
  el.value = typedNum(kgNow() ?? el.dataset.before);
});
$app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.kg) e.target.blur(); });

$app.addEventListener('change', async (e) => {
  if (e.target.dataset.change === 'foto') {
    const f = e.target.files?.[0], { key } = e.target.dataset, tela = location.hash, caixa = e.target.closest('label');
    if (!f) return;
    e.target.disabled = true;
    caixa.querySelector('span').textContent = 'Preparando…';
    try { await fotos.poe(key, f); } catch (err) { console.error(err); avisa('Não deu para usar essa foto', 'Tente outra.'); }
    if (location.hash !== tela) return;
    const w = share && workoutByKey(key);
    if (w && fotos.mini(key)) await openShare(w, share.formato).catch(() => render()); else render();
    return;
  }
  if (e.target.dataset.change === 'import') {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const backup = JSON.parse(await f.text());
      if (backup?.app !== 'treinitto') throw new Error();
      const when = backup.exportedAt ? new Date(backup.exportedAt).toLocaleDateString('pt-BR') : '?';
      if (!(await confirma(`Restaurar o backup de ${when}?`, 'Os dados deste aparelho serão substituídos.', 'Restaurar', { perigo: true }))) return;
      await data.importAll(backup);
      location.hash = '#/perfil';
      location.reload();
    } catch {
      avisa('Esse arquivo não é um backup do Treinitto');
    }
    return;
  }
});

document.addEventListener('keydown', (e) => {
  // Janela aberta: o Tab fica preso dentro dela (como nos diálogos do Radix).
  if (e.key === 'Tab') {
    const sh = $app.querySelector('.sheet');
    if (sh) {
      const f = [...sh.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null);
      if (f.length) {
        const first = f[0], last = f[f.length - 1];
        if (!sh.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && (document.activeElement === first || document.activeElement === sh)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
  }
  // preventDefault: o foco volta para a linha, e o mesmo Enter a abriria de novo
  if (e.key === 'Enter' && e.target.id === 'set-name') { e.preventDefault(); actions['close-setting'](); }
  else if (e.key === 'Enter' && e.target.id === 'weight-input') { e.preventDefault(); actions['add-weight'](); }
  else if (e.key === 'Escape' && setSheet) actions['close-setting']();
  else if (e.key === 'Enter' && e.target.id === 'ficha-name') { e.preventDefault(); actions['ficha-save-name'](); }
  else if (e.key === 'Escape' && fsheet) actions['close-ficha-sheet']();
  else if (e.key === 'Escape' && picker) actions['close-picker']();
  else if (e.key === 'Escape' && share) actions['close-share']();
  else if (e.key === 'Escape' && helpOpen) actions['close-help']();
  else if (e.key === 'Escape' && parseRoute().name === 'trilha' && !parseRoute().param && currentPopup()) actions['close-popup']();
  else if (e.key === 'Escape' && session?.adding) actions['close-add']();
  else if (e.key === 'Escape' && session?.comoFor != null) actions['close-como']();
  else if (e.key === 'Escape' && session?.detailFor != null) actions['close-detail']();
  else if (e.key === 'Escape' && session?.swapFor !== null && session?.swapFor !== undefined) actions['close-swap']();
});

// iPhone só mostra o efeito de toque (:active) se existir um ouvinte de toque.
document.addEventListener('touchstart', () => {}, { passive: true });

// ---------- Início ----------

async function boot() {
  await data.init();
  profile = await data.getProfile();
  registerCustom();
  streakOnOpen = profile.streak;
  refreshWeekAndStreak();
  if (profile.goal) draft = { goal: profile.goal, trainingDays: [...trainingDays()] };
  // Moedas chegaram depois: quem já tinha XP ganha um saldo inicial proporcional + 50 de boas-vindas.
  if (profile.coins === undefined || profile.coins === null) {
    profile.coins = 50 + Math.floor((profile.xp || 0) / 4);
    profile.avatarOwned = profile.avatarOwned || [];
    data.saveProfile(profile);
  }
  const hadSplits = Boolean(profile.splits?.length);
  if (ensureSplit() || !hadSplits) data.saveProfile(profile);
  applyTheme();
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  if (profile.goal && !profile.seenHelp) helpOpen = true;
  window.addEventListener('treinitto-synced', async (e) => {
    if (!e.detail?.changed) return;
    const onWorkout = parseRoute().name === 'treino';
    await adoptCloud();
    if (!onWorkout) onRoute({ manter: true });
  });
  // Chegou foto de outro aparelho: atualiza só as telas que mostram fotos.
  window.addEventListener('treinitto-fotos', () => {
    const { name, param } = parseRoute();
    if (!share && fixing === null && ((name === 'perfil' && (!param || param === 'galeria')) || (name === 'treinos' && param === 'historico'))) render();
  });
  restoreSession();
  window.addEventListener('hashchange', onRoute);
  // Ao abrir o app, sempre começa na trilha (treino em andamento aparece com "Continuar").
  if (profile.goal && parseRoute().name !== 'entrar') window.history.replaceState(null, '', '#/trilha');
  onRoute();
  // Ao voltar para o app (trocou de aba, desbloqueou a tela): salva, retoma o descanso e a tela acesa.
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    // Ficou mais de 10 minutos fora? Ao voltar, abre na trilha.
    else if (hiddenAt && Date.now() - hiddenAt > 10 * 60 * 1000) {
      // Voltar depois de um tempo conta como abrir o app de novo: os avisos podem aparecer.
      staleHidden = false; weekHidden = false;
      if (session?.started && anySetDone() && Date.now() - hiddenAt > 12 * 3600 * 1000) session.staleDate = new Date(session.startedAt || hiddenAt).toLocaleDateString('sv-SE');
      if (parseRoute().name === 'trilha') render(); else if (parseRoute().name !== 'entrar') go('trilha');
    }
    if (document.visibilityState === 'hidden') data.flush();
    if (!session) return;
    if (document.visibilityState === 'hidden') { persistSession(); return; }
    if (session.restEnd && restInterval) tickRest();
    if (parseRoute().name === 'treino') keepAwake(session.started);
  });
  window.addEventListener('pagehide', () => { persistSession(); data.flush(); });
  data.onCloudUser((u) => {
    if (!u && parseRoute().name !== 'entrar') go('entrar');
    else if (u && parseRoute().name === 'entrar') go(profile.goal ? 'trilha' : 'objetivo');
  });
  // Com a conta ligada: busca o que mudou em outro aparelho (sem travar a abertura do app).
  if (data.cloudUser()) {
    data.syncDown().then(async (r) => {
      if (r.changed) {
        const onWorkout = parseRoute().name === 'treino';
        await adoptCloud();
        if (!onWorkout) onRoute({ manter: true });
      }
      // Só depois de sincronizar, para não salvar duas vezes o que outro aparelho já salvou.
      await saveExpired();
    });
  } else await saveExpired();
}

boot().finally(() => { window.appPronto = true; window.dispatchEvent(new Event('treinitto-pronto')); }).catch((err) => {
  console.error(err);
  $app.innerHTML = '<p class="loading">Não foi possível abrir o Treinitto. Recarregue a página.</p>';
});

guardaEmblemas();
