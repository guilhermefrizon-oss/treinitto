// ==========================================================
// Conquistas: séries com vários níveis, calculadas pelo histórico.
//
// Para usar arte própria: ponha a miniatura em assets/badges/<nome>.webp, a grande em assets/badges/g/<nome>.webp
// e o nome em BADGE_ART.
//   'treinos'      vale para todos os níveis da série (o número do nível aparece na faixa)
//   'treinos-100'  vale só para aquele nível
// Sem imagem, o app desenha o emblema. A lista de nomes está em assets/badges/LEIA.md.
//
// profile.badges = { id: { date? } }: o que já foi ganho não se perde mais.
// ==========================================================

import { SPLITS } from './content.js';
import { levelInfo, LEVELS } from './game.js';

export const BADGE_ART = [
  'treinos-1', 'treinos-5', 'treinos-10', 'treinos-25', 'treinos-50', 'treinos-75', 'treinos-100',
  'treinos-150', 'treinos-200', 'treinos-300', 'treinos-400', 'treinos-500', 'treinos-750', 'treinos-1000',
  'sequencia-3', 'sequencia-7', 'sequencia-14', 'sequencia-30', 'sequencia-50', 'sequencia-75',
  'sequencia-100', 'sequencia-150', 'sequencia-200', 'sequencia-300', 'semanas-1', 'semanas-4', 'semanas-8',
  'semanas-12', 'semanas-26', 'semanas-52', 'semanas-104', 'semanas-156', 'meses-2', 'meses-3', 'meses-6',
  'meses-12', 'meses-24', 'meses-36', 'meses-48', 'meses-60', 'horas-5', 'horas-10', 'horas-24', 'horas-50',
  'horas-100', 'horas-250', 'horas-500', 'horas-1000', 'plano-1', 'plano-5', 'plano-10', 'plano-26',
  'plano-52', 'plano-104', 'cargas-1', 'cargas-15', 'cargas-50', 'cargas-100', 'cargas-200', 'cargas-350',
  'cargas-500', 'recordes-1', 'recordes-10', 'recordes-25', 'recordes-50', 'recordes-100', 'recordes-200',
  'peso-40', 'peso-60', 'peso-80', 'peso-100', 'peso-150', 'peso-200', 'peso-250', 'peso-300', 'puxado-1',
  'puxado-10', 'puxado-50', 'puxado-100', 'puxado-200', 'desafios-1', 'desafios-5', 'desafios-15',
  'desafios-30', 'toneladas-6', 'toneladas-25', 'toneladas-50', 'toneladas-150', 'toneladas-400',
  'toneladas-635', 'toneladas-1000', 'toneladas-2000', 'toneladas-2900', 'treinao-3', 'treinao-5',
  'treinao-8', 'treinao-10', 'treinao-15', 'treinao-20', 'series-100', 'series-500', 'series-1000',
  'series-2500', 'series-5000', 'series-10000', 'series-20000', 'repeticoes-1000', 'repeticoes-5000',
  'repeticoes-10000', 'repeticoes-25000', 'repeticoes-50000', 'repeticoes-100000', 'repeticoes-200000',
  'peito-5', 'peito-25', 'peito-75', 'peito-150', 'peito-300', 'costas-5', 'costas-25', 'costas-75',
  'costas-150', 'costas-300', 'pernas-5', 'pernas-25', 'pernas-75', 'pernas-150', 'pernas-300', 'ombros-5',
  'ombros-25', 'ombros-75', 'ombros-150', 'ombros-300', 'bracos-5', 'bracos-25', 'bracos-75', 'bracos-150',
  'bracos-300', 'abdomen-5', 'abdomen-25', 'abdomen-75', 'abdomen-150', 'abdomen-300', 'cardio-1',
  'cardio-10', 'cardio-50', 'cardio-150', 'variedade-10', 'variedade-25', 'variedade-40', 'variedade-60',
  'variedade-80', 'nivel-2', 'nivel-3', 'nivel-4', 'nivel-5', 'nivel-6', 'nivel-7', 'nivel-8', 'nivel-9',
  'nivel-10', 'estrelas-1', 'estrelas-10', 'estrelas-25', 'estrelas-50', 'estrelas-100', 'estrelas-250',
  'estrelas-500', 'cedo-1', 'cedo-10', 'cedo-50', 'cedo-150', 'noite-1', 'noite-10', 'noite-50', 'noite-150',
  'fds-1', 'fds-10', 'fds-50', 'fds-100', 'ciclo', 'corpotodo', 'setedias', 'estacoes', 'volta', 'longo',
  'minhaficha', 'anonovo', 'dezembro'
];

const num = (n) => Number(n).toLocaleString('pt-BR');
const pl = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
export const METALS = ['bronze', 'prata', 'ouro', 'esmeralda', 'rubi', 'diamante'];

// [id, nome, ícone, valor(m), descrição(meta), níveis: [meta, nome], etiqueta curta da faixa (opcional)]
const CATEGORIES = [
  { name: 'Constância', shape: 'flor', series: [
    ['treinos', 'Treinos', 'dumbbell', (m) => m.workouts, (g) => `Conclua ${pl(g, 'treino', 'treinos')}`,
      [[1, 'Primeiro passo'], [5, 'Aquecendo'], [10, 'Frequentador'], [25, 'Rato de academia'], [50, 'Meia centena'], [75, 'Sócio antigo'], [100, 'Centurião'], [150, 'Da casa'], [200, 'Duzentão'], [300, 'Espartano'], [400, 'Incansável'], [500, 'Quinhentos'], [750, 'Patrimônio da academia'], [1000, 'Mil treinos']]],
    ['sequencia', 'Sequência', 'flame2', (m) => m.streak, (g) => `Sequência de ${num(g)} treinos`,
      [[3, 'Pegando ritmo'], [7, 'Imparável'], [14, 'Embalado'], [30, 'Chama acesa'], [50, 'Fogo alto'], [75, 'Em brasa'], [100, 'Cem sem falhar'], [150, 'Vulcão'], [200, 'Etna'], [300, 'Chama eterna']]],
    ['semanas', 'Semanas cheias', 'calendar', (m) => m.perfectWeeks, (g) => `${pl(g, 'semana', 'semanas')} sem faltar`,
      [[1, 'Semana perfeita'], [4, 'Mês de ferro'], [8, 'Dois meses de ferro'], [12, 'Trimestre de ferro'], [26, 'Meio ano de ferro'], [52, 'Ano de ferro'], [104, 'Dois anos de ferro'], [156, 'Três anos de ferro']]],
    ['meses', 'Meses ativos', 'repeat', (m) => m.months, (g) => `Treine em ${pl(g, 'mês diferente', 'meses diferentes')}`,
      [[2, 'Segundo mês'], [3, 'Uma estação'], [6, 'Meio ano'], [12, 'Um ano'], [24, 'Dois anos'], [36, 'Três anos'], [48, 'Quatro anos'], [60, 'Cinco anos']]],
    ['horas', 'Horas', 'clock', (m) => m.hours, (g) => `Some ${num(g)} horas de treino`,
      [[5, 'Primeiras horas'], [10, 'Dez horas'], [24, 'Um dia inteiro'], [50, 'Cinquenta horas'], [100, 'Cem horas'], [250, 'Dedicado'], [500, 'Quinhentas horas'], [1000, 'Mil horas']], (g) => `${num(g)} h`],
    ['plano', 'Plano', 'layers', (m) => m.units, (g) => `${pl(g, 'semana', 'semanas')} do plano`,
      [[1, 'Base concluída'], [5, 'Meia viagem'], [10, 'Dez semanas'], [26, 'Metade do ano'], [52, 'Volta ao mundo'], [104, 'Duas voltas ao mundo']]]
  ] },
  { name: 'Força', shape: 'escudo', series: [
    ['cargas', 'Subir a carga', 'trend', (m) => m.ups, (g) => `Aumente a carga ${pl(g, 'vez', 'vezes')}`,
      [[1, 'Subiu a carga'], [15, 'Evolução constante'], [50, 'Sempre subindo'], [100, 'Cem degraus'], [200, 'Alpinista'], [350, 'Monte Branco'], [500, 'Acima das nuvens']]],
    ['recordes', 'Recordes', 'medal', (m) => m.records, (g) => `Bata ${pl(g, 'recorde', 'recordes')} de carga`,
      [[1, 'Recordista'], [10, 'Dez recordes'], [25, 'Caçador de recordes'], [50, 'Recorde é rotina'], [100, 'Cem recordes'], [200, 'Rei dos recordes']]],
    ['peso', 'Peso máximo', 'weight', (m) => m.maxLoad, (g) => `${num(g)} kg em um exercício`,
      [[40, 'Quarentinha'], [60, 'Sessentão'], [80, 'Oitenta quilos'], [100, 'Três dígitos'], [150, 'Peso pesado'], [200, 'Duzentos quilos'], [250, 'Guindaste'], [300, 'Hércules']], (g) => `${num(g)} kg`],
    ['puxado', 'Nível Puxado', 'target', (m) => m.hard, (g) => `${pl(g, 'treino', 'treinos')} no nível Puxado`,
      [[1, 'Sem medo do puxado'], [10, 'Gosta de sofrer'], [50, 'Casca-grossa'], [100, 'Gladiador'], [200, 'Coliseu']]],
    ['desafios', 'Desafios', 'trophy', (m) => m.challenges, (g) => `Vença ${pl(g, 'desafio', 'desafios')} do plano`,
      [[1, 'Desafio vencido'], [5, 'Desafiante'], [15, 'Colecionador de troféus'], [30, 'Invencível']]]
  ] },
  { name: 'Volume', shape: 'hexagono', series: [
    ['toneladas', 'Peso levantado', 'dumbbell', (m) => m.tons, (g) => `${num(g)} toneladas no total`,
      [[6, 'Um elefante'], [25, 'Vinte e cinco toneladas'], [50, 'Cinquenta toneladas'], [150, 'Uma baleia-azul'], [400, 'Um Boeing 747'], [635, 'Cristo Redentor'], [1000, 'Mil toneladas'], [2000, 'Duas mil toneladas'], [2900, 'Foguete da Lua']], (g) => `${num(g)} t`],
    ['treinao', 'Num treino só', 'weight', (m) => m.bestTons, (g) => `${num(g)} toneladas em um treino`,
      [[3, 'Três toneladas'], [5, 'Cinco toneladas'], [8, 'Oito toneladas'], [10, 'Dez toneladas'], [15, 'Quinze toneladas'], [20, 'Vinte toneladas']], (g) => `${num(g)} t`],
    ['series', 'Séries', 'list', (m) => m.sets, (g) => `Conclua ${num(g)} séries`,
      [[100, 'Cem séries'], [500, 'Quinhentas séries'], [1000, 'Mil séries'], [2500, 'Série atrás de série'], [5000, 'Cinco mil séries'], [10000, 'Dez mil séries'], [20000, 'Vinte mil séries']]],
    ['repeticoes', 'Repetições', 'repeat', (m) => m.reps, (g) => `Some ${num(g)} repetições`,
      [[1000, 'Mil repetições'], [5000, 'Cinco mil'], [10000, 'Dez mil'], [25000, 'Vinte e cinco mil'], [50000, 'Cinquenta mil'], [100000, 'Cem mil'], [200000, 'Duzentas mil']]]
  ] },
  { name: 'Músculos', shape: 'octogono', series: [
    ...[['peito', 'Peito', 'm:barbell', ['Peito', 'Peito em dia', 'Peitoral de ferro', 'Peito de aço', 'Armadura']],
      ['costas', 'Costas', 'm:back', ['Costas', 'Costas em dia', 'Costas largas', 'Asas abertas', 'Muralha']],
      ['pernas', 'Pernas', 'm:leg', ['Pernas', 'Não pula perna', 'Pernas de ferro', 'Colunas romanas', 'Fundação de pedra']],
      ['ombros', 'Ombros', 'm:shoulder', ['Ombros', 'Ombros em dia', 'Ombros largos', 'Ombros de pedra', 'Atlas']],
      ['bracos', 'Braços', 'm:bicep', ['Braços', 'Braços em dia', 'Manga apertada', 'Braços de ferro', 'Camisa rasgada']],
      ['abdomen', 'Abdômen', 'm:body', ['Abdômen', 'Core em dia', 'Core firme', 'Tanquinho', 'Core de mármore']]]
      .map(([id, name, ico, names]) => [id, name, ico, (m) => m.muscles[id], (g) => `Faça ${name.toLowerCase()} em ${num(g)} treinos`,
        [[5, `${names[0]}: começo`], [25, names[1]], [75, names[2]], [150, names[3]], [300, names[4]]]]),
    ['cardio', 'Cardio', 'bike', (m) => m.muscles.cardio, (g) => `Faça cardio em ${pl(g, 'treino', 'treinos')}`,
      [[1, 'Coração ligado'], [10, 'Fôlego novo'], [50, 'Fôlego de sobra'], [150, 'Maratonista']]],
    ['variedade', 'Variedade', 'swap', (m) => m.exercises, (g) => `Faça ${num(g)} exercícios diferentes`,
      [[10, 'Curioso'], [25, 'Explorador'], [40, 'Conhece a academia'], [60, 'Já testou quase tudo'], [80, 'Enciclopédia']]]
  ] },
  { name: 'Jornada', shape: 'estrela', series: [
    ['nivel', 'Nível', 'crown', (m) => m.level, (g) => `Chegue ao nível ${g}`,
      [2, 3, 4, 5, 6, 7, 8, 9, 10].map((l) => [l, LEVELS[l - 1].title])],
    ['estrelas', 'Três estrelas', 'medal', (m) => m.stars, (g) => `${pl(g, 'treino', 'treinos')} com 3 estrelas`,
      [[1, 'Treino completo'], [10, 'Capricho'], [25, 'Perfeccionista'], [50, 'Nada fica de fora'], [100, 'Cem perfeitos'], [250, 'Constelação'], [500, 'Via Láctea']]],
    ['cedo', 'Madrugador', 'sun', (m) => m.early, (g) => `${pl(g, 'treino', 'treinos')} antes das 8h`,
      [[1, 'Acordou cedo'], [10, 'Antes do café'], [50, 'Galo da academia'], [150, 'Dono do amanhecer']]],
    ['noite', 'Coruja', 'moon', (m) => m.night, (g) => `${pl(g, 'treino', 'treinos')} depois das 21h`,
      [[1, 'Treino noturno'], [10, 'Coruja'], [50, 'Apaga a luz'], [150, 'Dono da noite']]],
    ['fds', 'Fim de semana', 'calendar', (m) => m.weekend, (g) => `${pl(g, 'sábado ou domingo', 'sábados ou domingos')}`,
      [[1, 'Sábado de treino'], [10, 'Sem folga'], [50, 'Fim de semana ativo'], [100, 'Cem fins de semana']]]
  ] },
  { name: 'Especiais', shape: 'estrela', series: [
    ['ciclo', 'Ciclo completo', 'repeat', (m) => m.cycle, () => 'Todos os treinos da divisão', [['cycle', 'Ciclo completo']]],
    ['corpotodo', 'Corpo inteiro', 'm:body', (m) => m.weekMuscles, () => 'Os 6 grupos na mesma semana', [[6, 'Corpo inteiro']]],
    ['setedias', 'Sete dias', 'calendar', (m) => m.weekdays, () => 'Um treino em cada dia', [[7, 'Sete dias']]],
    ['estacoes', 'Quatro estações', 'sun', (m) => m.seasons, () => 'Treine nas quatro estações', [[4, 'Quatro estações']]],
    ['volta', 'De volta', 'undo', (m) => m.comeback, () => 'Volte após 14 dias parado', [[1, 'De volta']]],
    ['longo', 'Treino longo', 'timer', (m) => m.longest, () => 'Treine por 90 minutos', [[90, 'Treino longo']], (g) => `${g} min`],
    ['minhaficha', 'Do meu jeito', 'book', (m) => m.ownPlan, () => 'Treine com uma ficha sua', [[1, 'Do meu jeito']]],
    ['anonovo', 'Ano novo', 'flag', (m) => m.newYear, () => 'Treine de 1 a 7 de janeiro', [[1, 'Ano novo']]],
    ['dezembro', 'Natal em forma', 'flame2', (m) => m.christmas, () => 'Treine entre 20 e 31 de dezembro', [[1, 'Natal em forma']]]
  ] }
];

const MUSCLES = [['peito', /peito/i], ['costas', /costas/i], ['pernas', /quadríceps|glúteos|posterior de coxa|panturrilha|adutores/i],
  ['ombros', /ombro|trapézio/i], ['bracos', /bíceps|tríceps|antebraço/i], ['abdomen', /abdômen/i], ['cardio', /condicionamento/i]];
const dayOf = (date) => new Date(`${date}T12:00:00`);
const mondayOf = (date) => { const d = dayOf(date); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('sv-SE'); };

function measure(profile, history, exercises) {
  const list = [...(history || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)) || (a.at || 0) - (b.at || 0));
  const m = { workouts: list.length, streak: Math.max(profile.bestStreak || 0, profile.streak || 0), level: levelInfo(profile.xp || 0).level,
    ups: 0, records: 0, maxLoad: 0, hard: 0, challenges: 0, bestTons: 0, sets: 0, reps: 0, early: 0, night: 0, comeback: 0, longest: 0, ownPlan: 0, newYear: 0, christmas: 0, weekMuscles: 0,
    muscles: Object.fromEntries(MUSCLES.map(([id]) => [id, 0])) };
  let kg = 0, minutes = 0, prev = null;
  const best = {}, weeks = {}, weekMuscles = {}, months = new Set(), weekdays = new Set(), seasons = new Set(), weekend = new Set(), used = new Set(), keys = new Set();
  for (const w of list) {
    const d = dayOf(w.date), month = d.getMonth(), day = d.getDate(), wd = d.getDay(), week = mondayOf(w.date);
    (weeks[week] = weeks[week] || new Set()).add(w.date);
    months.add(w.date.slice(0, 7)); weekdays.add(wd); keys.add(w.workout);
    seasons.add(Math.floor(((month + 1) % 12) / 3));                    // dez-fev, mar-mai, jun-ago, set-nov
    if (wd === 0 || wd === 6) weekend.add(w.date);
    if (month === 0 && day <= 7) m.newYear = 1;
    if (month === 11 && day >= 20) m.christmas = 1;
    if (prev && (d - prev) / 86400000 > 14) m.comeback = 1;
    prev = d;
    if (w.level === 'puxado') m.hard += 1;
    if (w.workout === 'DESAFIO') m.challenges += 1;
    if (String(w.workout || '').startsWith('F-')) m.ownPlan = 1;
    minutes += w.minutes || 0;
    m.longest = Math.max(m.longest, w.minutes || 0);
    // Hora só vale se o treino foi salvo no próprio dia.
    const at = w.at ? new Date(w.at) : null;
    if (at && at.toLocaleDateString('sv-SE') === w.date) { if (at.getHours() < 8) m.early += 1; else if (at.getHours() >= 21) m.night += 1; }
    const worked = new Set();
    let workoutKg = 0;
    for (const r of w.results || []) {
      const ex = exercises[r.exerciseId], sets = r.sets || [];
      if (r.up) m.ups += 1;
      if (!sets.length) continue;
      used.add(r.exerciseId);
      m.sets += sets.length;
      if (!ex) continue;
      MUSCLES.forEach(([id, re]) => { if (re.test(ex.group || '')) worked.add(id); });
      if (!ex.unit) m.reps += sets.reduce((t, x) => t + (x.reps || 0), 0);
      if (!ex.unit && !ex.assisted) workoutKg += sets.reduce((t, x) => t + (x.load || 0) * (x.reps || 0), 0) * (ex.perSide ? 2 : 1);
      if (!ex.increment) continue;
      const loads = sets.map((x) => x.load || 0);
      const top = ex.assisted ? -Math.min(...loads) : Math.max(...loads);
      if (!ex.assisted) m.maxLoad = Math.max(m.maxLoad, top);
      if (best[r.exerciseId] !== undefined && top > best[r.exerciseId]) m.records += 1;
      best[r.exerciseId] = Math.max(best[r.exerciseId] ?? -Infinity, top);
    }
    worked.forEach((id) => { m.muscles[id] += 1; if (id !== 'cardio') (weekMuscles[week] = weekMuscles[week] || new Set()).add(id); });
    kg += workoutKg;
    m.bestTons = Math.max(m.bestTons, workoutKg / 1000);
  }
  const goal = (profile.trainingDays || []).length || profile.daysPerWeek || 4;
  m.perfectWeeks = Object.values(weeks).filter((s) => s.size >= goal).length;
  m.weekMuscles = Math.max(0, ...Object.values(weekMuscles).map((s) => s.size));
  m.stars = Object.values(profile.lessonStars || {}).filter((s) => s >= 3).length;
  Object.assign(m, { months: months.size, weekdays: weekdays.size, seasons: seasons.size, weekend: weekend.size, exercises: used.size, tons: kg / 1000, hours: minutes / 60 });
  // Ciclo completo: todos os treinos diferentes da divisão atual.
  const split = profile.splits?.length ? profile.splits.at(-1).split : 'abcd';
  const cycle = [...new Set((SPLITS[split]?.seq || []).map(([, k]) => k))];
  m.cycleGoal = Math.max(1, cycle.length);
  m.cycle = cycle.filter((k) => keys.has(k)).length;
  return m;
}

// Categorias → séries → níveis. unitsDone = semanas do plano terminadas.
export function achievementGroups(profile, history, exercises, unitsDone = 0) {
  const m = { ...measure(profile, history, exercises), units: unitsDone };
  const won = profile.badges || {};
  return CATEGORIES.map(({ name, shape, series }) => ({
    name,
    // Desafio saiu da trilha: as conquistas dele só aparecem para quem já tem alguma.
    series: series.filter(([sid]) => sid !== 'desafios' || m.challenges || Object.keys(won).some((k) => k.startsWith('desafios-'))).map(([sid, title, ico, value, desc, levels, label]) => {
      const cur = value(m) || 0;
      const tiers = levels.map(([g, tierName], i) => {
        const goal = g === 'cycle' ? m.cycleGoal : g;
        const id = levels.length > 1 ? `${sid}-${goal}` : sid;
        const done = cur >= goal || Boolean(won[id]);
        return { id, series: sid, name: tierName, desc: desc(goal), ico, shape, goal, cur: Math.min(done ? goal : cur, goal), done, date: won[id]?.date || null,
          metal: levels.length > 1 ? METALS[Math.round((i / (levels.length - 1)) * (METALS.length - 1))] : 'ouro',
          label: levels.length > 1 || label ? (label || num)(goal) : '' };
      });
      return { id: sid, name: title, tiers, got: tiers.filter((t) => t.done).length };
    })
  }));
}
export const achievements = (...args) => achievementGroups(...args).flatMap((c) => c.series.flatMap((s) => s.tiers));
