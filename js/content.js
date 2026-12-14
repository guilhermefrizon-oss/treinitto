// ==========================================================
// Conteúdo das trilhas e exercícios.
// Por enquanto fica no código; depois pode ir para o Firestore
// (coleções "units" e "exercises") sem mudar o resto do app.
//
// youtubeId: cole só o ID do vídeo (o que vem depois de "v=").
// Vazio = o app mostra um link de busca no YouTube.
// ==========================================================

export const exercises = {
  'agachamento-corpo': {
    name: 'Agachamento com peso do corpo',
    level: 'Nível 1 · Técnica',
    sets: 3, reps: 15, startLoad: 0, increment: 0,
    tip: 'Pés na largura dos ombros. Leve o quadril para trás como se fosse sentar.',
    youtubeId: ''
  },
  'agachamento-goblet': {
    name: 'Agachamento goblet',
    level: 'Nível 1 · Técnica',
    sets: 3, reps: 12, startLoad: 12, increment: 2,
    tip: 'Segure o halter junto ao peito. Cotovelos por dentro dos joelhos lá embaixo.',
    youtubeId: ''
  },
  'agachamento-livre': {
    name: 'Agachamento livre',
    level: 'Nível 2 · Técnica + carga',
    sets: 3, reps: 10, startLoad: 40, increment: 2.5,
    tip: 'Pés na largura dos ombros, joelhos na direção das pontas dos pés. Desça até a coxa ficar paralela ao chão.',
    youtubeId: ''
  },
  'agachamento-pausa': {
    name: 'Agachamento com pausa',
    level: 'Nível 2 · Controle',
    sets: 3, reps: 8, startLoad: 35, increment: 2.5,
    tip: 'Segure 2 segundos lá embaixo, sem relaxar o tronco, e suba com força.',
    youtubeId: ''
  },
  'leg-press': {
    name: 'Leg press 45°',
    level: 'Acessório',
    sets: 3, reps: 12, startLoad: 100, increment: 10,
    tip: 'Lombar sempre encostada no banco. Não trave os joelhos no alto.',
    youtubeId: ''
  },
  'cadeira-extensora': {
    name: 'Cadeira extensora',
    level: 'Acessório',
    sets: 3, reps: 12, startLoad: 30, increment: 5,
    tip: 'Suba sem dar tranco e segure 1 segundo no topo.',
    youtubeId: ''
  },
  'stiff-halteres': {
    name: 'Stiff com halteres',
    level: 'Acessório',
    sets: 3, reps: 10, startLoad: 14, increment: 2,
    tip: 'Joelhos levemente flexionados. Desça com a coluna neutra até sentir alongar atrás da coxa.',
    youtubeId: ''
  },
  'panturrilha-pe': {
    name: 'Panturrilha em pé',
    level: 'Acessório',
    sets: 3, reps: 15, startLoad: 40, increment: 5,
    tip: 'Amplitude completa: desça bem o calcanhar e suba até a ponta dos pés.',
    youtubeId: ''
  }
};

export const units = [
  {
    id: 'u2',
    eyebrow: 'UNIDADE 2 · SEÇÃO 1',
    title: 'Agachamento na técnica',
    desc: 'Domine o movimento antes de subir a carga',
    lessons: [
      { id: 'u2-l1', title: 'Peso do corpo', exercises: ['agachamento-corpo', 'panturrilha-pe'] },
      { id: 'u2-l2', title: 'Goblet', exercises: ['agachamento-goblet', 'cadeira-extensora', 'panturrilha-pe'] },
      { id: 'u2-l3', title: 'Treino A · Agachamento livre', exercises: ['leg-press', 'agachamento-livre', 'cadeira-extensora', 'stiff-halteres', 'panturrilha-pe'] },
      { id: 'u2-l4', title: 'Agachamento com pausa', exercises: ['agachamento-pausa', 'leg-press', 'stiff-halteres'] },
      { id: 'u2-bau', title: 'Baú bônus', type: 'chest', exercises: ['agachamento-corpo'] },
      { id: 'u2-final', title: 'Desafio da unidade', type: 'trophy', exercises: ['agachamento-livre', 'agachamento-pausa', 'leg-press'] }
    ]
  }
];

export const goals = [
  { id: 'massa', short: 'Hipertrofia', title: 'Ganhar massa muscular', desc: 'Hipertrofia com progressão de carga' },
  { id: 'gordura', short: 'Emagrecimento', title: 'Perder gordura', desc: 'Mais volume e um pouco de cardio' },
  { id: 'forca', short: 'Força', title: 'Ficar mais forte', desc: 'Menos repetições, mais carga' },
  { id: 'habito', short: 'Hábito', title: 'Criar o hábito', desc: 'Começar do zero, sem pressão' }
];

export const rules = {
  restSeconds: 120,   // descanso entre séries
  xpPerSet: 5,
  xpLessonBonus: 20,
  promoteTop: 5,      // sobem de liga
  demoteBottom: 2     // descem de liga
};
