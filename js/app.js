// ==========================================================
// Treinitto — app de página única (rotas por hash).
//   #/boas-vindas  #/objetivo  #/trilha  #/treino/<lição>  #/concluido  #/liga
// ==========================================================

import { units, exercises, workouts, levels, goals, rules } from './content.js';
import * as data from './data.js';

const $app = document.getElementById('app');

let profile = null;
let draft = { goal: 'massa', days: 4 };   // escolhas do onboarding
let session = null;                         // treino em andamento
let lastResult = null;                      // dados da tela de conclusão
let league = null;
let restInterval = null;
let picker = null;                          // lição com a escolha de nível aberta

// ---------- Utilidades ----------

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtNum = (n) => Number(n).toLocaleString('pt-BR');
const fmtLoad = (kg, ex) => (kg ? `${fmtNum(kg)} kg${ex?.perSide ? ' cada' : ''}` : 'Peso do corpo');
const fmtReps = (n, ex) => (ex?.unit === 's' ? `${n} s` : `${n}`);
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
  list: (s) => svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', s),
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
// A carga é guardada por exercício, então vale em qualquer nível e em qualquer dia em que ele aparecer.
function nextLoad(item, sets) {
  const ex = exercises[item.id];
  const hitAll = sets.length === item.sets && sets.every((s) => s.done && s.reps >= item.reps);
  return hitAll ? sets[0].load + ex.increment : sets[0].load;
}

const workoutOf = (lesson) => workouts[lesson.workout];
const lessonTitle = (lesson) => {
  const wk = workoutOf(lesson);
  return /^[A-D]$/.test(wk.letter) ? `Treino ${wk.letter} · ${wk.title}` : wk.title;
};
const planStats = (plan, level) => {
  const sets = plan.reduce((n, i) => n + i.sets, 0);
  const minutes = Math.max(10, Math.round((sets * (rules.secondsPerSet + level.rest)) / 60 / 5) * 5);
  return { exercises: plan.length, sets, minutes };
};

function newSession(lessonId, levelId) {
  const lesson = allLessons().find((l) => l.id === lessonId);
  const level = levels.find((lv) => lv.id === levelId) || levels[1];
  if (!lesson) return null;
  const items = workoutOf(lesson)[level.id];
  const allSets = items.map(buildSets);
  return {
    lesson,
    level,
    items,
    allSets,                                // séries de cada exercício (guardadas ao pular de um para outro)
    status: items.map(() => 'pending'),     // pending | done | skipped
    started: false,
    view: 'list',                           // list (resumo) | exercise
    exIndex: 0,
    xp: 0,
    restLeft: 0,
    sets: allSets[0]
  };
}

// Próximo exercício pendente depois de "from" (dá a volta na lista). -1 = nenhum.
function nextPending(from) {
  const n = session.items.length;
  for (let k = 1; k < n; k++) {
    const i = (from + k) % n;
    if (session.status[i] === 'pending') return i;
  }
  return -1;
}

const anySetDone = () => session.allSets.some((sets) => sets.some((st) => st.done));

function goToExercise(i) {
  stopRest();
  session.started = true;
  session.exIndex = i;
  session.sets = session.allSets[i];
  session.view = 'exercise';
  render();
  window.scrollTo(0, 0);
}

function buildSets(item) {
  const ex = exercises[item.id];
  const load = profile.loads[item.id] ?? ex.startLoad;
  return Array.from({ length: item.sets }, () => ({ load, reps: item.reps, done: false }));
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
        <div class="tags" role="radiogroup" aria-labelledby="dias">
          ${[2, 3, 4, 5, 6].map((n) => `<button type="button" class="tag" role="radio" aria-checked="${draft.days === n}" data-action="pick-days" data-n="${n}">${n}</button>`).join('')}
        </div>
      </div>
      <div class="spacer"></div>
      <button type="button" class="btn btn--primary" data-action="save-onboarding">Continuar</button>
    </section>`,

  trilha: () => {
    const current = currentLessonIndex();
    const offsets = [0, -50, 50, 10, -50, 20];
    const goal = goals.find((g) => g.id === profile.goal);
    let index = 0;

    const unitBlock = (unit, u) => {
      const nodes = unit.lessons.map((l, i) => {
        const gi = index++;
        const x = offsets[i % offsets.length];
        const wk = workoutOf(l);
        const title = lessonTitle(l);
        const done = profile.completedLessons.includes(l.id);
        const isCurrent = gi === current;
        const lockedIcon = l.type === 'chest' ? icon.chest(30) : l.type === 'trophy' ? icon.trophy(28) : icon.lock(26);
        let node;
        if (done) node = `<button type="button" class="node node--done" data-action="open-lesson" data-id="${l.id}" aria-label="${esc(title)}, concluído. Refazer">${icon.check(30)}</button>`;
        else if (isCurrent) node = `<span class="start-tip" aria-hidden="true">COMEÇAR</span><button type="button" class="node node--current" data-action="open-lesson" data-id="${l.id}" aria-label="${esc(title)}, começar">${l.type === 'chest' ? icon.chest(36) : l.type === 'trophy' ? icon.trophy(36) : `<span class="node__letter">${wk.letter}</span>`}</button>`;
        else node = `<button type="button" class="node node--locked" disabled aria-label="${esc(title)}, bloqueado">${lockedIcon}</button>`;
        const label = /^[A-D]$/.test(wk.letter) ? `${wk.letter} · ${wk.title}` : wk.title.split(' · ')[0];
        const showMascot = gi === current + 1;
        const side = x < 0 ? 'path__mascot--right' : '';
        return `<li class="path__item ${isCurrent ? 'path__item--current' : ''}" style="--x:${x}px">${showMascot ? `<span class="path__mascot ${side}">${mascot(110)}</span>` : ''}${node}<span class="node__label ${done || isCurrent ? '' : 'node__label--locked'}" aria-hidden="true">${esc(label)}</span></li>`;
      }).join('');

      return `
      <div class="unit ${u > 0 && index - unit.lessons.length > current ? 'unit--locked' : ''}">
        <div class="unit__text">
          <span class="unit__eyebrow">${unit.eyebrow}</span>
          <h${u === 0 ? 1 : 2} class="unit__title">${unit.title}</h${u === 0 ? 1 : 2}>
          <span class="unit__desc">${unit.desc}</span>
        </div>
      </div>
      <ol class="path" aria-label="Treinos da unidade ${u + 1}">${nodes}</ol>`;
    };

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
      ${units.map(unitBlock).join('')}
      <div class="spacer"></div>
      ${bottomNav('trilha')}
    </section>
    ${picker ? levelSheet(picker) : ''}`;
  },

  treino: () => {
    if (!session) return views.trilha();
    if (session.view === 'list') return workoutList();
    const { exIndex, sets, items, level } = session;
    const item = items[exIndex];
    const ex = exercises[item.id];
    const total = items.length;
    const currentSet = sets.findIndex((s) => !s.done);
    const allDone = currentSet === -1;
    const active = session.status.filter((st) => st !== 'skipped').length || 1;
    const doneCount = session.status.filter((st) => st === 'done').length + (allDone ? 1 : 0);
    const pct = Math.round((doneCount / active) * 100);
    const position = session.status.slice(0, exIndex).filter((st) => st !== 'skipped').length + 1;

    const video = ex.youtubeId
      ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(ex.youtubeId)}?rel=0" title="Execução: ${esc(ex.name)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
      : `<a class="video" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' execução')}" target="_blank" rel="noopener" aria-label="Ver execução de ${esc(ex.name)} no YouTube">
          <span class="video__play">${icon.play()}</span><span class="video__label">Ver execução no YouTube</span></a>`;

    const rows = sets.map((s, i) => {
      const cls = s.done ? 'set--done' : i === currentSet ? 'set--current' : '';
      const editable = i === currentSet;
      const load = editable && ex.increment
        ? `<span class="stepper"><button type="button" data-action="load" data-d="-1" aria-label="Diminuir carga">−</button><span>${fmtLoad(s.load, ex)}</span><button type="button" data-action="load" data-d="1" aria-label="Aumentar carga">+</button></span>`
        : `<span style="font-size:15px">${fmtLoad(s.load, ex)}</span>`;
      const reps = editable
        ? `<span class="stepper"><button type="button" data-action="reps" data-d="-1" aria-label="${ex.unit === 's' ? 'Menos segundos' : 'Menos repetições'}">−</button><span>${fmtReps(s.reps, ex)}</span><button type="button" data-action="reps" data-d="1" aria-label="${ex.unit === 's' ? 'Mais segundos' : 'Mais repetições'}">+</button></span>`
        : `<span>${fmtReps(s.reps, ex)}</span>`;
      return `<li class="set ${cls}"><span>${i + 1}</span>${load}${reps}<span class="set__check">${s.done ? icon.check() : ''}</span></li>`;
    }).join('');

    const isLast = nextPending(exIndex) === -1;
    const action = allDone
      ? `<p class="notice">${!ex.increment ? 'Perfetto! Exercício concluído.' : nextLoad(item, sets) > sets[0].load ? `Perfetto! Próximo treino: ${fmtLoad(nextLoad(item, sets), ex)} ↑` : `Quase lá! Mantenha ${fmtLoad(sets[0].load, ex)} no próximo treino`}</p>
         <button type="button" class="btn btn--primary" data-action="next-exercise">${isLast ? `${icon.flag(22)} Finalizar treino` : `Próximo exercício ${icon.arrow(22)}`}</button>`
      : `${session.restLeft > 0 ? `<div class="rest">${icon.clock(18)}<span>Descanso <span id="rest-time">${fmtTime(session.restLeft)}</span></span><button type="button" data-action="skip-rest">Pular</button></div>` : ''}
         <button type="button" class="btn btn--primary" data-action="complete-set">${icon.check(22)} Concluir série ${currentSet + 1}</button>`;

    return `
    <section class="screen">
      <div class="topbar">
        <button type="button" class="icon-btn" data-action="quit" aria-label="Sair do treino">${icon.close(24)}</button>
        <div class="progress" role="progressbar" aria-label="Progresso do treino" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="progress__bar" style="width:${pct}%"></div></div>
        <span class="xp-pill">${icon.bolt(18)}+${session.xp}</span>
        <button type="button" class="icon-btn" data-action="open-list" aria-label="Ver lista de exercícios">${icon.list(24)}</button>
      </div>
      <div>
        <span class="eyebrow">${esc(lessonTitle(session.lesson).toUpperCase())} · ${level.name.toUpperCase()} · ${position} DE ${active}</span>
        <h1 class="display exercise__title">${esc(ex.name)}</h1>
        <div class="tags"><span class="tag tag--lg">${icon.target(16)}${esc(ex.group)}</span><span class="tag tag--lg">${icon.repeat(16)}${item.sets}×${fmtReps(item.reps, ex)}</span><span class="tag tag--lg">${icon.clock(16)}${level.rest} s</span></div>
      </div>
      ${video}
      <div class="mascot-row">${mascot(84)}<p class="bubble tip">${esc(ex.tip)}</p></div>
      <div class="sets">
        <div class="sets__head" aria-hidden="true"><span>SÉRIE</span><span class="th-icon">${icon.weight(14)}CARGA</span><span class="th-icon">${icon.repeat(14)}${ex.unit === 's' ? 'TEMPO' : 'REPS'}</span><span></span></div>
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
      <p class="muted" style="font-weight:700">${esc(lastResult.title)} concluído${lastResult.skipped ? ` · ${lastResult.skipped} ${lastResult.skipped > 1 ? 'exercícios ficaram de fora' : 'exercício ficou de fora'}` : ''}</p>
      <div class="done__cards">
        <div class="done__card"><strong style="color:var(--gold-text)">+${lastResult.xp}</strong><span>XP</span></div>
        <div class="done__card"><strong style="color:var(--orange-text)">${lastResult.streak}</strong><span>DIAS SEGUIDOS</span></div>
      </div>
      ${lastResult.loads.length ? `<div class="done__loads">
        <h2 class="section-title">Cargas do próximo treino</h2>
        <ul>${lastResult.loads.map((l) => `<li><span>${esc(l.name)}</span><span>${fmtLoad(l.load, l.ex)}${l.up ? ' ↑' : ''}</span></li>`).join('')}</ul>
      </div>` : ''}
      <div class="spacer"></div>
      <a class="btn btn--primary" href="#/trilha">Continuar ${icon.arrow(22)}</a>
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

// Lista de exercícios do treino: aparece antes de começar e pelo botão de lista durante o treino.
function workoutList() {
  const s = session;
  const wk = workoutOf(s.lesson);
  const plan = s.items.filter((_, i) => s.status[i] !== 'skipped');
  const st = planStats(plan, s.level);
  const pending = s.status.filter((x) => x === 'pending').length;

  const rows = s.items.map((item, i) => {
    const ex = exercises[item.id];
    const state = s.status[i];
    const isCurrent = s.started && i === s.exIndex && state === 'pending';
    const doneSets = s.allSets[i].filter((x) => x.done).length;
    const meta = `<span class="tag">${icon.repeat(14)}${item.sets}×${fmtReps(item.reps, ex)}</span><span class="tag">${icon.weight(14)}${fmtLoad(s.allSets[i][0].load, ex)}</span>`;
    let badge = '';
    if (state === 'done') badge = `<span class="wl__badge wl__badge--done">${icon.check(14)} Feito</span>`;
    else if (state === 'skipped') badge = `<span class="wl__badge">${icon.pause(12)} Pulado</span>`;
    else if (isCurrent) badge = `<span class="wl__badge wl__badge--now">${icon.playLine(12)} Agora</span>`;
    else if (doneSets) badge = `<span class="wl__badge">${doneSets} de ${item.sets} séries</span>`;

    let actionsHtml = '';
    if (state === 'skipped') actionsHtml = `<button type="button" class="wl__icon" data-action="toggle-skip" data-i="${i}" aria-label="Incluir ${esc(ex.name)} de volta" title="Incluir de volta">${icon.undo(20)}</button>`;
    else if (state === 'pending') {
      actionsHtml = `${s.started && !isCurrent ? `<button type="button" class="wl__icon wl__icon--go" data-action="go-exercise" data-i="${i}" aria-label="Fazer ${esc(ex.name)} agora" title="Fazer agora">${icon.playLine(20)}</button>` : ''}
        <button type="button" class="wl__icon" data-action="toggle-skip" data-i="${i}" aria-label="Pular ${esc(ex.name)}" title="Pular">${icon.pause(20)}</button>`;
    }
    return `<li class="wl__item wl__item--${state} ${isCurrent ? 'wl__item--current' : ''}">
      <span class="wl__num">${state === 'done' ? icon.check(16) : i + 1}</span>
      <span class="wl__text"><span class="wl__name">${esc(ex.name)}</span><span class="wl__group">${esc(ex.group)}</span><span class="wl__meta">${meta}</span>${badge}</span>
      <span class="wl__actions">${actionsHtml}</span>
    </li>`;
  }).join('');

  let footer;
  if (!s.started) {
    footer = `<button type="button" class="btn btn--primary" data-action="start-workout" ${pending ? '' : 'disabled'}>${pending ? `${icon.playLine(22)} Começar treino` : 'Inclua pelo menos 1 exercício'}</button>`;
  } else {
    const canGoOn = s.status[s.exIndex] === 'pending' || nextPending(s.exIndex) !== -1;
    footer = `${canGoOn ? `<button type="button" class="btn btn--primary" data-action="back-to-workout">${icon.playLine(22)} Voltar ao treino</button>` : ''}
      ${anySetDone() ? `<button type="button" class="btn ${canGoOn ? 'btn--ghost' : 'btn--primary'}" data-action="finish-now">${icon.flag(20)} Finalizar treino agora</button>` : ''}`;
  }

  return `
  <section class="screen">
    <div class="topbar">
      <button type="button" class="icon-btn" data-action="quit" aria-label="Sair do treino">${icon.close(24)}</button>
      <span class="topbar__title">${s.started ? 'Exercícios do treino' : 'Resumo do treino'}</span>
      ${s.started ? `<span class="xp-pill">${icon.bolt(18)}+${s.xp}</span>` : '<span></span>'}
    </div>
    <div>
      <span class="eyebrow">${esc(s.level.name.toUpperCase())}</span>
      <h1 class="display exercise__title">${esc(lessonTitle(s.lesson))}</h1>
      <span class="muted" style="font-weight:600">${esc(wk.muscles)}</span>
      <div class="tags">
        <span class="tag tag--lg">${icon.dumbbell(16)}${plan.length} exercícios</span>
        <span class="tag tag--lg">${icon.layers(16)}${st.sets} séries</span>
        <span class="tag tag--lg">${icon.timer(16)}~${st.minutes} min</span>
      </div>
    </div>
    ${!s.started ? `<div class="mascot-row">${mascot(72)}<p class="bubble tip">Máquina ocupada ou algum incômodo? Pule o exercício aqui, ou durante o treino pelo botão de lista.</p></div>` : ''}
    <ol class="wl">${rows}</ol>
    <div class="spacer"></div>
    ${footer}
  </section>`;
}

// Folha que abre ao tocar num círculo: escolha entre Leve, Normal e Puxado.
function levelSheet(lessonId) {
  const lesson = allLessons().find((l) => l.id === lessonId);
  if (!lesson) return '';
  const wk = workoutOf(lesson);
  const unit = units.find((u) => u.lessons.includes(lesson));
  const bars = (n) => `<span class="level__bars" aria-hidden="true">${[1, 2, 3].map((b) => `<i class="${b <= n ? 'on' : ''}"></i>`).join('')}</span>`;

  const cards = levels.map((lv, i) => {
    const plan = wk[lv.id];
    const st = planStats(plan, lv);
    const names = plan.map((it) => exercises[it.id].name).join(' · ');
    return `<li><a class="level level--${lv.id}" href="#/treino/${lesson.id}/${lv.id}">
      <span class="level__head">${bars(i + 1)}<span class="level__name">${lv.name}</span><span class="level__time">${icon.timer(16)}~${st.minutes} min</span></span>
      <span class="level__meta"><span class="tag">${icon.dumbbell(14)}${st.exercises} exercícios</span><span class="tag">${icon.layers(14)}${st.sets} séries</span><span class="tag">${icon.clock(14)}${lv.rest} s</span></span>
      <span class="level__list">${esc(names)}</span>
    </a></li>`;
  }).join('');

  return `
  <div class="sheet-backdrop" data-action="close-picker"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">
    <div class="sheet__head">
      <div>
        <span class="eyebrow">${esc(unit.eyebrow.split(' · ')[0])}</span>
        <h2 class="display sheet__title" id="sheet-title">${esc(lessonTitle(lesson))}</h2>
        <span class="muted sheet__muscles">${icon.target(16)} ${esc(wk.muscles)}</span>
      </div>
      <button type="button" class="icon-btn" data-action="close-picker" aria-label="Fechar">${icon.close(24)}</button>
    </div>
    <h3 class="section-title">Escolha o nível de hoje</h3>
    <ul class="levels">${cards}</ul>
  </div>`;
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

function render() {
  const { name } = parseRoute();
  $app.innerHTML = (views[name] || views.trilha)();
  const sheet = $app.querySelector('.sheet');
  if (sheet) sheet.focus({ preventScroll: true });
}

async function onRoute() {
  const { name, param, extra } = parseRoute();
  picker = null;

  if (name === 'treino') {
    // Sem nível na rota (link antigo) → volta para a trilha.
    if (!extra && !session) return go('trilha');
    if (!session || session.lesson.id !== param || (extra && session.level.id !== extra)) session = newSession(param, extra);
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
  session.restLeft = session.level.rest;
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

  'open-lesson': (el) => { picker = el.dataset.id; render(); },
  'close-picker': () => { picker = null; render(); },

  load: (el) => {
    const exId = session.items[session.exIndex].id;
    const step = exercises[exId].increment;
    const set = session.sets.find((s) => !s.done);
    set.load = Math.max(0, set.load + step * Number(el.dataset.d));
    // carga ajustada vale para as séries seguintes também
    session.sets.forEach((s) => { if (!s.done) s.load = set.load; });
    render();
  },

  reps: (el) => {
    const set = session.sets.find((s) => !s.done);
    const step = exercises[session.items[session.exIndex].id].unit === 's' ? 5 : 1;
    set.reps = Math.max(0, set.reps + step * Number(el.dataset.d));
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

  'start-workout': () => {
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
  'go-exercise': (el) => goToExercise(Number(el.dataset.i)),
  'back-to-workout': () => {
    if (session.status[session.exIndex] === 'pending') { session.view = 'exercise'; render(); window.scrollTo(0, 0); return; }
    const nx = nextPending(session.exIndex);
    if (nx >= 0) goToExercise(nx);
  },
  'finish-now': async () => {
    if (session.status.includes('pending') && !confirm('Finalizar o treino agora? Os exercícios que faltam ficam como pulados.')) return;
    await finishLesson();
  },

  'next-exercise': async () => {
    session.status[session.exIndex] = 'done';
    const nx = nextPending(session.exIndex);
    if (nx >= 0) return goToExercise(nx);
    await finishLesson();
  },

  quit: () => {
    if (anySetDone() && !confirm('Sair do treino? O progresso deste treino não será salvo.')) return;
    session = null;
    stopRest();
    go('trilha');
  }
};

async function finishLesson() {
  const s = session;
  stopRest();
  const earned = s.xp + rules.xpLessonBonus;

  // Só entram exercícios com pelo menos 1 série feita. Carga sobe só se fez todas as séries com todas as reps.
  s.results = [];
  s.items.forEach((item, i) => {
    const sets = s.allSets[i];
    const done = sets.filter((x) => x.done);
    if (!done.length) return;
    const load = nextLoad(item, sets);
    s.results.push({ exerciseId: item.id, sets: done.map(({ load: l, reps }) => ({ load: l, reps })), nextLoad: load, up: load > sets[0].load });
  });
  const skipped = s.items.length - s.results.length;

  s.results.forEach((r) => { profile.loads[r.exerciseId] = r.nextLoad; });
  if (!profile.completedLessons.includes(s.lesson.id)) profile.completedLessons.push(s.lesson.id);
  profile.xp += earned;
  profile.weeklyXp += earned;
  applyStreak();

  lastResult = {
    title: `${lessonTitle(s.lesson)} (${s.level.name})`,
    xp: earned,
    skipped,
    streak: profile.streak,
    loads: s.results
      .filter((r) => exercises[r.exerciseId].increment)
      .map((r) => ({ name: exercises[r.exerciseId].name, load: r.nextLoad, up: r.up, ex: exercises[r.exerciseId] }))
  };

  session = null;
  await data.saveProfile(profile);
  await data.logWorkout({ lessonId: s.lesson.id, workout: s.lesson.workout, level: s.level.id, date: today(), xp: earned, results: s.results });
  go('concluido');
}

$app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || !actions[el.dataset.action]) return;
  actions[el.dataset.action](el);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && picker) actions['close-picker']();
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
