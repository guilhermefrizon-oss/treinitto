// ==========================================================
// Treinitto — app de página única (rotas por hash).
//   #/boas-vindas  #/objetivo  #/trilha  #/treino/<lição>  #/concluido  #/liga
// ==========================================================

import { units, exercises, goals, rules } from './content.js';
import * as data from './data.js';

const $app = document.getElementById('app');

let profile = null;
let draft = { goal: 'massa', days: 4 };   // escolhas do onboarding
let session = null;                         // treino em andamento
let lastResult = null;                      // dados da tela de conclusão
let league = null;
let restInterval = null;

// ---------- Utilidades ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = (n) => Number(n).toLocaleString('pt-BR');
const fmtLoad = (kg) => (kg ? `${fmtNum(kg)} kg` : 'Peso do corpo');
const today = () => new Date().toLocaleDateString('sv-SE');           // AAAA-MM-DD local
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const weekStart = () => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));                    // segunda-feira
  return d.toLocaleDateString('sv-SE');
};
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const go = (route) => { location.hash = `#/${route}`; };

// ---------- Ícones (SVG inline, sem dependências) ----------

const svg = (body, size = 24, extra = '') =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;

const icon = {
  back: (s) => svg('<path d="M15 18l-6-6 6-6"/>', s),
  close: (s) => svg('<path d="M6 6l12 12M18 6L6 18"/>', s),
  check: (s = 16) => svg('<path d="M5 12l5 5 9-10"/>', s, 'stroke-width="4"'),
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

const mascot = (w) => `<img class="mascot" src="assets/treinitto.svg" width="${w}" height="${w / 2}" alt="">`;

const bottomNav = (active) => {
  const item = (route, label, ic) =>
    `<a href="#/${route}" ${active === route ? 'aria-current="page"' : ''}>${ic(24)}${label}</a>`;
  return `<nav class="bottom-nav" aria-label="Navegação principal">
    ${item('trilha', 'Trilha', icon.home)}
    ${item('treinos', 'Treinos', icon.dumbbell)}
    ${item('liga', 'Liga', icon.shield)}
    ${item('perfil', 'Perfil', icon.user)}
  </nav>`;
};

// ---------- Regras de progresso ----------

const allLessons = () => units.flatMap((u) => u.lessons);
const currentLessonIndex = () => {
  const i = allLessons().findIndex((l) => !profile.completedLessons.includes(l.id));
  return i === -1 ? allLessons().length : i;
};

function refreshWeekAndStreak() {
  // Zera o XP semanal na virada da semana (segunda-feira).
  const ws = weekStart();
  if (profile.weekStart !== ws) { profile.weekStart = ws; profile.weeklyXp = 0; }

  // Sequência perdida? (mais de 1 dia sem treino e sem congelamento disponível)
  if (profile.lastWorkoutDate) {
    const gap = daysBetween(profile.lastWorkoutDate, today());
    if (gap > 2 || (gap === 2 && profile.freezes === 0)) profile.streak = 0;
  }
}

function applyStreak() {
  const t = today();
  if (!profile.lastWorkoutDate) { profile.streak = 1; }
  else {
    const gap = daysBetween(profile.lastWorkoutDate, t);
    if (gap === 0) { /* já treinou hoje: mantém */ }
    else if (gap === 1) profile.streak += 1;
    else if (gap === 2 && profile.freezes > 0) { profile.freezes -= 1; profile.streak += 1; }
    else profile.streak = 1;
  }
  profile.lastWorkoutDate = t;
}

// Progressão dupla: bateu todas as repetições em todas as séries → sobe a carga no próximo treino.
function nextLoad(exId, sets) {
  const ex = exercises[exId];
  const hitAll = sets.every((s) => s.reps >= ex.reps);
  return hitAll ? sets[0].load + ex.increment : sets[0].load;
}

function newSession(lessonId) {
  const lesson = allLessons().find((l) => l.id === lessonId);
  if (!lesson) return null;
  return {
    lesson,
    exIndex: 0,
    xp: 0,
    restLeft: 0,
    results: [],
    sets: buildSets(lesson.exercises[0])
  };
}

function buildSets(exId) {
  const ex = exercises[exId];
  const load = profile.loads[exId] ?? ex.startLoad;
  return Array.from({ length: ex.sets }, () => ({ load, reps: ex.reps, done: false }));
}

// ---------- Telas ----------

const views = {
  'boas-vindas': () => `
    <section class="screen">
      <div class="welcome__logo" aria-hidden="true">treinitto</div>
      <div class="welcome__hero">
        <p class="bubble">Ciao! Sono Treinitto. Bora transformar treino em hábito?</p>
        <img class="mascot" src="assets/treinitto.svg" width="280" height="140" alt="Treinitto, o haltere mascote">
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
        <div class="progress" role="progressbar" aria-label="Progresso do cadastro" aria-valuemin="0" aria-valuemax="4" aria-valuenow="2"><div class="progress__bar" style="width:50%"></div></div>
        <span class="muted" style="font-weight:800;font-size:14px">2/4</span>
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
        <h2 class="section-title" id="dias">Quantos dias por semana?</h2>
        <div class="chips" role="radiogroup" aria-labelledby="dias">
          ${[2, 3, 4, 5, 6].map((n) => `<button type="button" class="chip" role="radio" aria-checked="${draft.days === n}" data-action="pick-days" data-n="${n}">${n}</button>`).join('')}
        </div>
      </div>
      <div class="spacer"></div>
      <button type="button" class="btn btn--primary" data-action="save-onboarding">Continuar</button>
    </section>`,

  trilha: () => {
    const unit = units[0];
    const current = currentLessonIndex();
    const offsets = [0, -50, 50, 10, -50, 20];
    const goal = goals.find((g) => g.id === profile.goal);

    const nodes = unit.lessons.map((l, i) => {
      const x = offsets[i % offsets.length];
      const done = profile.completedLessons.includes(l.id);
      const isCurrent = i === current;
      const lockedIcon = l.type === 'chest' ? icon.chest(30) : l.type === 'trophy' ? icon.trophy(28) : icon.lock(26);
      let node;
      if (done) node = `<a class="node node--done" href="#/treino/${l.id}" aria-label="${esc(l.title)}, concluída. Refazer">${icon.check(30)}</a>`;
      else if (isCurrent) node = `<span class="start-tip" aria-hidden="true">COMEÇAR</span><a class="node node--current" href="#/treino/${l.id}" aria-label="${esc(l.title)}, começar">${l.type === 'chest' ? icon.chest(36) : l.type === 'trophy' ? icon.trophy(36) : icon.dumbbell(38)}</a>`;
      else node = `<button type="button" class="node node--locked" disabled aria-label="${esc(l.title)}, bloqueada">${lockedIcon}</button>`;
      const showMascot = i === current + 1;
      const side = x < 0 ? 'path__mascot--right' : '';
      return `<li class="path__item" style="--x:${x}px">${showMascot ? `<span class="path__mascot ${side}">${mascot(110)}</span>` : ''}${node}</li>`;
    }).join('');

    return `
    <section class="screen screen--nav">
      <div class="stats">
        <span class="stats__goal">${icon.dumbbell(18)}${goal ? esc(goal.short) : 'Treino'}</span>
        <div class="stats__list">
          <span class="stat stat--streak" aria-label="Sequência de ${profile.streak} dias">${icon.flame()}${profile.streak}</span>
          <span class="stat stat--freeze" aria-label="${profile.freezes} congelamentos">${icon.freeze()}${profile.freezes}</span>
          <span class="stat stat--xp" aria-label="${fmtNum(profile.xp)} pontos de experiência">${icon.bolt()}${fmtNum(profile.xp)}</span>
        </div>
      </div>
      <div class="unit">
        <div class="unit__text">
          <span class="unit__eyebrow">${unit.eyebrow}</span>
          <h1 class="unit__title">${unit.title}</h1>
          <span class="unit__desc">${unit.desc}</span>
        </div>
        <button type="button" class="icon-btn" aria-label="Guia da unidade">${icon.book(22)}</button>
      </div>
      <ol class="path" aria-label="Lições da unidade" style="list-style:none;margin:0">${nodes}</ol>
      <div class="spacer"></div>
      ${bottomNav('trilha')}
    </section>`;
  },

  treino: () => {
    if (!session) return views.trilha();
    const { lesson, exIndex, sets } = session;
    const exId = lesson.exercises[exIndex];
    const ex = exercises[exId];
    const total = lesson.exercises.length;
    const currentSet = sets.findIndex((s) => !s.done);
    const allDone = currentSet === -1;
    const pct = Math.round(((exIndex + (allDone ? 1 : 0)) / total) * 100);

    const video = ex.youtubeId
      ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(ex.youtubeId)}?rel=0" title="Execução: ${esc(ex.name)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
      : `<a class="video" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' execução')}" target="_blank" rel="noopener" aria-label="Ver execução de ${esc(ex.name)} no YouTube">
          <span class="video__play">${icon.play()}</span><span class="video__label">Ver execução no YouTube</span></a>`;

    const rows = sets.map((s, i) => {
      const cls = s.done ? 'set--done' : i === currentSet ? 'set--current' : '';
      const editable = i === currentSet;
      const load = editable && ex.increment
        ? `<span class="stepper"><button type="button" data-action="load" data-d="-1" aria-label="Diminuir carga">−</button><span>${fmtLoad(s.load)}</span><button type="button" data-action="load" data-d="1" aria-label="Aumentar carga">+</button></span>`
        : `<span style="font-size:15px">${fmtLoad(s.load)}</span>`;
      const reps = editable
        ? `<span class="stepper"><button type="button" data-action="reps" data-d="-1" aria-label="Menos repetições">−</button><span>${s.reps}</span><button type="button" data-action="reps" data-d="1" aria-label="Mais repetições">+</button></span>`
        : `<span>${s.reps}</span>`;
      return `<li class="set ${cls}"><span>${i + 1}</span>${load}${reps}<span class="set__check">${s.done ? icon.check() : ''}</span></li>`;
    }).join('');

    const isLast = exIndex === total - 1;
    const action = allDone
      ? `<p class="notice">${nextLoad(exId, sets) > sets[0].load ? `Perfetto! Próximo treino: ${fmtLoad(nextLoad(exId, sets))} ↑` : `Quase lá! Mantenha ${fmtLoad(sets[0].load)} no próximo treino`}</p>
         <button type="button" class="btn btn--primary" data-action="next-exercise">${isLast ? 'Finalizar treino' : 'Próximo exercício'}</button>`
      : `${session.restLeft > 0 ? `<div class="rest">${icon.clock(18)}<span>Descanso <span id="rest-time">${fmtTime(session.restLeft)}</span></span><button type="button" data-action="skip-rest">Pular</button></div>` : ''}
         <button type="button" class="btn btn--primary" data-action="complete-set">Concluir série ${currentSet + 1}</button>`;

    return `
    <section class="screen">
      <div class="topbar">
        <button type="button" class="icon-btn" data-action="quit" aria-label="Sair do treino">${icon.close(24)}</button>
        <div class="progress" role="progressbar" aria-label="Progresso do treino" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="progress__bar" style="width:${pct}%"></div></div>
        <span class="xp-pill">${icon.bolt(18)}+${session.xp}</span>
      </div>
      <div>
        <span class="eyebrow">EXERCÍCIO ${exIndex + 1} DE ${total}</span>
        <h1 class="display exercise__title">${esc(ex.name)}</h1>
        <span class="muted" style="font-weight:600">${esc(ex.level)} · ${ex.sets}×${ex.reps}</span>
      </div>
      ${video}
      <div class="mascot-row">${mascot(84)}<p class="bubble tip">${esc(ex.tip)}</p></div>
      <div class="sets">
        <div class="sets__head" aria-hidden="true"><span>SÉRIE</span><span>CARGA</span><span>REPS</span><span></span></div>
        <ol style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">${rows}</ol>
      </div>
      <div class="spacer"></div>
      ${action}
    </section>`;
  },

  concluido: () => {
    if (!lastResult) return views.trilha();
    return `
    <section class="screen done">
      <div class="spacer"></div>
      <img class="mascot" src="assets/treinitto.svg" width="220" height="110" alt="">
      <h1 class="display">Perfetto!</h1>
      <p class="muted" style="font-weight:700">${esc(lastResult.title)} concluído</p>
      <div class="done__cards">
        <div class="done__card"><strong style="color:var(--gold-text)">+${lastResult.xp}</strong><span>XP</span></div>
        <div class="done__card"><strong style="color:var(--orange-text)">${lastResult.streak}</strong><span>DIAS SEGUIDOS</span></div>
      </div>
      <div class="done__loads">
        <h2 class="section-title">Cargas do próximo treino</h2>
        <ul>${lastResult.loads.map((l) => `<li><span>${esc(l.name)}</span><span>${fmtLoad(l.load)}${l.up ? ' ↑' : ''}</span></li>`).join('')}</ul>
      </div>
      <div class="spacer"></div>
      <a class="btn btn--primary" href="#/trilha">Continuar</a>
    </section>`;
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
      ${league ? `<ol class="ranking" aria-label="Classificação da semana">${rows}</ol>` : '<p class="loading">Carregando liga…</p>'}
      <div class="spacer"></div>
      ${bottomNav('liga')}
    </section>`;
  },

  // Telas ainda não desenhadas
  treinos: () => placeholder('treinos', 'Seus treinos', 'Histórico e treinos livres chegam na próxima versão.'),
  perfil: () => placeholder('perfil', 'Perfil', `Modo de dados: ${data.mode() === 'firebase' ? 'Firebase' : 'local (sem Firebase)'}.`)
};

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
  const [name, param] = location.hash.replace(/^#\/?/, '').split('/');
  return { name: name || (profile.goal ? 'trilha' : 'boas-vindas'), param };
}

function render() {
  const { name } = parseRoute();
  $app.innerHTML = (views[name] || views.trilha)();
}

async function onRoute() {
  const { name, param } = parseRoute();

  if (name === 'treino') {
    if (!session || session.lesson.id !== param) session = newSession(param);
    if (!session) return go('trilha');
  }
  if (name !== 'treino') stopRest();
  if (name === 'liga') { league = null; render(); league = await data.getLeague(profile); }

  render();
  window.scrollTo(0, 0);
  $app.focus({ preventScroll: true });
}

// ---------- Descanso ----------

function startRest() {
  stopRest();
  session.restLeft = rules.restSeconds;
  restInterval = setInterval(() => {
    session.restLeft -= 1;
    const el = document.getElementById('rest-time');
    if (session.restLeft <= 0) { stopRest(); render(); if (navigator.vibrate) navigator.vibrate(200); }
    else if (el) el.textContent = fmtTime(session.restLeft);
  }, 1000);
}

function stopRest() {
  clearInterval(restInterval);
  restInterval = null;
  if (session) session.restLeft = 0;
}

// ---------- Ações ----------

const actions = {
  'pick-goal': (el) => { draft.goal = el.dataset.id; render(); },
  'pick-days': (el) => { draft.days = Number(el.dataset.n); render(); },

  'save-onboarding': async () => {
    profile.goal = draft.goal;
    profile.daysPerWeek = draft.days;
    await data.saveProfile(profile);
    go('trilha');
  },

  load: (el) => {
    const exId = session.lesson.exercises[session.exIndex];
    const step = exercises[exId].increment;
    const set = session.sets.find((s) => !s.done);
    set.load = Math.max(0, set.load + step * Number(el.dataset.d));
    // carga ajustada vale para as séries seguintes também
    session.sets.forEach((s) => { if (!s.done) s.load = set.load; });
    render();
  },

  reps: (el) => {
    const set = session.sets.find((s) => !s.done);
    set.reps = Math.max(0, set.reps + Number(el.dataset.d));
    render();
  },

  'complete-set': () => {
    const set = session.sets.find((s) => !s.done);
    set.done = true;
    session.xp += rules.xpPerSet;
    if (session.sets.some((s) => !s.done)) startRest(); else stopRest();
    render();
  },

  'skip-rest': () => { stopRest(); render(); },

  'next-exercise': async () => {
    const exId = session.lesson.exercises[session.exIndex];
    const load = nextLoad(exId, session.sets);
    session.results.push({ exerciseId: exId, sets: session.sets.map(({ load: l, reps }) => ({ load: l, reps })), nextLoad: load, up: load > session.sets[0].load });

    if (session.exIndex < session.lesson.exercises.length - 1) {
      session.exIndex += 1;
      session.sets = buildSets(session.lesson.exercises[session.exIndex]);
      render();
      window.scrollTo(0, 0);
      return;
    }
    await finishLesson();
  },

  quit: () => {
    if (session.sets.some((s) => s.done) && !confirm('Sair do treino? O progresso desta lição não será salvo.')) return;
    session = null;
    stopRest();
    go('trilha');
  }
};

async function finishLesson() {
  const s = session;
  const earned = s.xp + rules.xpLessonBonus;

  s.results.forEach((r) => { profile.loads[r.exerciseId] = r.nextLoad; });
  if (!profile.completedLessons.includes(s.lesson.id)) profile.completedLessons.push(s.lesson.id);
  profile.xp += earned;
  profile.weeklyXp += earned;
  applyStreak();

  lastResult = {
    title: s.lesson.title,
    xp: earned,
    streak: profile.streak,
    loads: s.results.map((r) => ({ name: exercises[r.exerciseId].name, load: r.nextLoad, up: r.up }))
  };

  session = null;
  await data.saveProfile(profile);
  await data.logWorkout({ lessonId: s.lesson.id, date: today(), xp: earned, results: s.results });
  go('concluido');
}

$app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !actions[el.dataset.action]) return;
  actions[el.dataset.action](el);
});

// ---------- Início ----------

async function boot() {
  await data.init();
  profile = await data.getProfile();
  refreshWeekAndStreak();
  if (profile.goal) draft = { goal: profile.goal, days: profile.daysPerWeek || 4 };
  window.addEventListener('hashchange', onRoute);
  onRoute();
}

boot().catch((err) => {
  console.error(err);
  $app.innerHTML = '<p class="loading">Não foi possível abrir o Treinitto. Recarregue a página.</p>';
});
