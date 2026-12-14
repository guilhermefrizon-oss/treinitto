// ==========================================================
// Conteúdo: exercícios, treinos (divisão ABCD) e trilha.
// Por enquanto fica no código; depois pode ir para o Firestore
// (coleções "exercises", "workouts" e "units") sem mudar o resto do app.
//
// Divisão ABCD (fixa para todos):
//   A · Pernas   B · Peito e tríceps   C · Costas e bíceps   D · Ombro e abdômen
// Cada círculo da trilha é um dia de treino com 3 níveis:
//   Leve (máquinas, menos volume) · Normal · Puxado (mais exercícios e séries)
//
// startLoad/increment em kg. perSide: carga é por halter.
// unit: 's' → o "reps" é em segundos (ex.: prancha).
// youtubeId: cole só o ID do vídeo (o que vem depois de "v="). Vazio = link de busca.
// ==========================================================

const ex = (name, group, startLoad, increment, tip, extra = {}) =>
  ({ name, group, startLoad, increment, tip, youtubeId: '', ...extra });

export const exercises = {
  // ---------- Pernas ----------
  'agachamento-livre': ex('Agachamento livre', 'Quadríceps e glúteos', 30, 2.5,
    'Pés na largura dos ombros, joelhos na direção das pontas dos pés. Desça até a coxa ficar paralela ao chão.'),
  'leg-press': ex('Leg press 45°', 'Quadríceps e glúteos', 80, 10,
    'Lombar sempre encostada no banco. Não trave os joelhos no alto.'),
  'afundo-halteres': ex('Afundo com halteres', 'Quadríceps e glúteos', 8, 2,
    'Passo longo, tronco reto. O joelho de trás quase encosta no chão.', { perSide: true }),
  'cadeira-extensora': ex('Cadeira extensora', 'Quadríceps', 30, 5,
    'Suba sem dar tranco e segure 1 segundo no topo.'),
  'mesa-flexora': ex('Mesa flexora', 'Posterior de coxa', 25, 5,
    'Quadril colado no banco. Desça devagar, contando 2 segundos.'),
  'stiff-halteres': ex('Stiff com halteres', 'Posterior de coxa', 12, 2,
    'Joelhos levemente flexionados. Desça com a coluna neutra até sentir alongar atrás da coxa.', { perSide: true }),
  'panturrilha-pe': ex('Panturrilha em pé', 'Panturrilha', 40, 5,
    'Amplitude completa: desça bem o calcanhar e suba até a ponta dos pés.'),

  // ---------- Peito ----------
  'supino-reto': ex('Supino reto com barra', 'Peito', 30, 2.5,
    'Escápulas encaixadas no banco, pés firmes no chão. A barra desce até o meio do peito.'),
  'supino-maquina': ex('Supino na máquina', 'Peito', 30, 5,
    'Ajuste o banco para a pegada ficar na linha do peito. Empurre sem tirar as costas do encosto.'),
  'supino-inclinado-halteres': ex('Supino inclinado com halteres', 'Peito superior', 12, 2,
    'Banco a 30°. Desça os halteres até a linha do peito, cotovelos levemente para dentro.', { perSide: true }),
  'crucifixo-maquina': ex('Crucifixo na máquina (peck deck)', 'Peito', 25, 5,
    'Cotovelos levemente flexionados o tempo todo. Feche apertando o peito, volte devagar.'),
  'crossover': ex('Crossover na polia', 'Peito', 10, 2.5,
    'Um pé à frente, tronco levemente inclinado. Junte as mãos na frente do quadril.'),

  // ---------- Tríceps ----------
  'triceps-polia': ex('Tríceps na polia', 'Tríceps', 20, 2.5,
    'Cotovelos colados ao corpo. Só o antebraço se mexe.'),
  'triceps-frances': ex('Tríceps francês com halter', 'Tríceps', 10, 2,
    'Cotovelos apontando para cima e próximos da cabeça. Desça o halter atrás da nuca com controle.'),
  'triceps-banco': ex('Tríceps no banco', 'Tríceps', 0, 0,
    'Mãos na borda do banco, quadril perto dele. Desça até o cotovelo formar 90°.'),

  // ---------- Costas ----------
  'puxada-frente': ex('Puxada frontal', 'Costas', 35, 5,
    'Peito para cima, puxe a barra até o queixo levando os cotovelos para baixo.'),
  'remada-baixa': ex('Remada baixa', 'Costas', 35, 5,
    'Coluna reta, puxe o triângulo até a barriga e junte as escápulas.'),
  'remada-curvada': ex('Remada curvada com barra', 'Costas', 30, 2.5,
    'Tronco inclinado a 45°, coluna neutra. Puxe a barra em direção ao umbigo.'),
  'remada-unilateral': ex('Remada unilateral com halter', 'Costas', 14, 2,
    'Joelho e mão apoiados no banco. Puxe o halter em direção ao quadril, não ao ombro.'),
  'pulldown': ex('Pulldown na polia', 'Costas', 20, 2.5,
    'Braços quase estendidos. Leve a barra até a coxa usando as costas, não os braços.'),

  // ---------- Bíceps ----------
  'rosca-direta': ex('Rosca direta com barra', 'Bíceps', 15, 2,
    'Cotovelos parados ao lado do corpo. Sem balançar o tronco.'),
  'rosca-alternada': ex('Rosca alternada com halteres', 'Bíceps', 8, 2,
    'Gire o punho na subida (palma para cima no topo). Um braço de cada vez.', { perSide: true }),
  'rosca-martelo': ex('Rosca martelo', 'Bíceps e antebraço', 8, 2,
    'Pegada neutra, como se segurasse um martelo. Cotovelos fixos.', { perSide: true }),

  // ---------- Ombro ----------
  'desenvolvimento-halteres': ex('Desenvolvimento com halteres', 'Ombro', 10, 2,
    'Sentado, costas apoiadas. Empurre os halteres para cima sem bater um no outro.', { perSide: true }),
  'desenvolvimento-maquina': ex('Desenvolvimento na máquina', 'Ombro', 20, 5,
    'Pegada na altura dos ombros. Empurre sem arquear a lombar.'),
  'elevacao-lateral': ex('Elevação lateral', 'Ombro', 5, 1,
    'Suba os halteres até a linha dos ombros, cotovelos levemente flexionados. Desça devagar.', { perSide: true }),
  'elevacao-frontal': ex('Elevação frontal', 'Ombro', 5, 1,
    'Suba até a altura dos olhos, sem balançar o corpo.', { perSide: true }),
  'crucifixo-inverso': ex('Crucifixo inverso na máquina', 'Ombro posterior', 20, 5,
    'Peito no encosto. Abra os braços apertando a parte de trás do ombro.'),
  'encolhimento': ex('Encolhimento com halteres', 'Trapézio', 14, 2,
    'Suba os ombros em direção às orelhas, segure 1 segundo, desça devagar.', { perSide: true }),

  // ---------- Abdômen ----------
  'abdominal-supra': ex('Abdominal supra', 'Abdômen', 0, 0,
    'Lombar no chão. Suba só até tirar as escápulas do chão, sem puxar o pescoço.'),
  'abdominal-maquina': ex('Abdominal na máquina', 'Abdômen', 20, 5,
    'Enrole o tronco para baixo usando o abdômen, não os braços.'),
  'elevacao-pernas': ex('Elevação de pernas', 'Abdômen', 0, 0,
    'Deitado, mãos sob o quadril. Suba as pernas sem tirar a lombar do chão.'),
  'prancha': ex('Prancha', 'Abdômen', 0, 0,
    'Cotovelos embaixo dos ombros, corpo em linha reta. Contraia abdômen e glúteos.', { unit: 's' })
};

// [id do exercício, séries, repetições (ou segundos)]
const w = (...items) => items.map(([id, sets, reps]) => ({ id, sets, reps }));

export const levels = [
  { id: 'leve', name: 'Leve', desc: 'Máquinas e menos volume. Bom para começar ou dia corrido.', rest: 75 },
  { id: 'normal', name: 'Normal', desc: 'O treino completo do dia.', rest: 90 },
  { id: 'puxado', name: 'Puxado', desc: 'Mais exercícios e séries. Para quem já tem base.', rest: 120 }
];

export const workouts = {
  A: {
    letter: 'A', title: 'Pernas', muscles: 'Quadríceps, posterior, glúteos e panturrilha',
    leve: w(['leg-press', 3, 12], ['cadeira-extensora', 3, 12], ['mesa-flexora', 3, 12], ['panturrilha-pe', 3, 15]),
    normal: w(['agachamento-livre', 3, 10], ['leg-press', 3, 12], ['cadeira-extensora', 3, 12], ['mesa-flexora', 3, 12], ['stiff-halteres', 3, 10], ['panturrilha-pe', 3, 15]),
    puxado: w(['agachamento-livre', 4, 8], ['leg-press', 4, 10], ['afundo-halteres', 3, 10], ['cadeira-extensora', 4, 12], ['mesa-flexora', 4, 12], ['stiff-halteres', 4, 10], ['panturrilha-pe', 4, 15])
  },
  B: {
    letter: 'B', title: 'Peito e tríceps', muscles: 'Peito, tríceps e um pouco de ombro',
    leve: w(['supino-maquina', 3, 12], ['crucifixo-maquina', 3, 12], ['triceps-polia', 3, 12], ['triceps-banco', 3, 10]),
    normal: w(['supino-reto', 3, 10], ['supino-inclinado-halteres', 3, 10], ['crucifixo-maquina', 3, 12], ['triceps-polia', 3, 12], ['triceps-frances', 3, 10]),
    puxado: w(['supino-reto', 4, 8], ['supino-inclinado-halteres', 4, 10], ['crossover', 3, 12], ['crucifixo-maquina', 3, 12], ['triceps-polia', 4, 10], ['triceps-frances', 3, 10], ['triceps-banco', 3, 12])
  },
  C: {
    letter: 'C', title: 'Costas e bíceps', muscles: 'Dorsais, meio das costas, bíceps e antebraço',
    leve: w(['puxada-frente', 3, 12], ['remada-baixa', 3, 12], ['rosca-direta', 3, 12], ['rosca-martelo', 3, 10]),
    normal: w(['puxada-frente', 3, 10], ['remada-baixa', 3, 10], ['remada-unilateral', 3, 10], ['rosca-direta', 3, 10], ['rosca-martelo', 3, 10]),
    puxado: w(['puxada-frente', 4, 8], ['remada-curvada', 4, 8], ['remada-baixa', 3, 10], ['remada-unilateral', 3, 10], ['pulldown', 3, 12], ['rosca-direta', 4, 10], ['rosca-alternada', 3, 10])
  },
  D: {
    letter: 'D', title: 'Ombro e abdômen', muscles: 'Ombros, trapézio e core',
    leve: w(['desenvolvimento-maquina', 3, 12], ['elevacao-lateral', 3, 12], ['abdominal-supra', 3, 15], ['prancha', 3, 30]),
    normal: w(['desenvolvimento-halteres', 3, 10], ['elevacao-lateral', 3, 12], ['crucifixo-inverso', 3, 12], ['encolhimento', 3, 12], ['abdominal-supra', 3, 15], ['prancha', 3, 30]),
    puxado: w(['desenvolvimento-halteres', 4, 8], ['elevacao-lateral', 4, 12], ['elevacao-frontal', 3, 10], ['crucifixo-inverso', 3, 12], ['encolhimento', 4, 12], ['abdominal-maquina', 3, 12], ['elevacao-pernas', 3, 12], ['prancha', 3, 45])
  },
  // Baú bônus: treino curto de core, entre uma volta do ABCD e outra.
  BAU: {
    letter: '+', title: 'Baú bônus · Core', muscles: 'Abdômen e estabilidade',
    leve: w(['abdominal-supra', 2, 15], ['prancha', 2, 30]),
    normal: w(['abdominal-supra', 3, 15], ['elevacao-pernas', 3, 12], ['prancha', 3, 30]),
    puxado: w(['abdominal-maquina', 3, 12], ['elevacao-pernas', 3, 15], ['abdominal-supra', 3, 20], ['prancha', 3, 45])
  },
  // Desafio final: corpo todo, um exercício principal de cada grupo.
  DESAFIO: {
    letter: '★', title: 'Desafio · Corpo todo', muscles: 'Um exercício principal de cada grupo',
    leve: w(['leg-press', 3, 12], ['supino-maquina', 3, 12], ['puxada-frente', 3, 12], ['desenvolvimento-maquina', 3, 12]),
    normal: w(['agachamento-livre', 3, 10], ['supino-reto', 3, 10], ['remada-baixa', 3, 10], ['desenvolvimento-halteres', 3, 10], ['rosca-direta', 3, 10], ['triceps-polia', 3, 12]),
    puxado: w(['agachamento-livre', 4, 8], ['supino-reto', 4, 8], ['remada-curvada', 4, 8], ['desenvolvimento-halteres', 4, 8], ['stiff-halteres', 3, 10], ['rosca-direta', 3, 10], ['triceps-polia', 3, 12])
  }
};

// Cada unidade é uma volta completa do ABCD + um nó especial.
const unit = (n, title, desc, special) => ({
  id: `u${n}`,
  eyebrow: `UNIDADE ${n} · TREINO ABCD`,
  title, desc,
  lessons: [
    ...['A', 'B', 'C', 'D'].map((k) => ({ id: `u${n}-${k.toLowerCase()}`, workout: k })),
    special === 'trophy'
      ? { id: `u${n}-desafio`, workout: 'DESAFIO', type: 'trophy' }
      : { id: `u${n}-bau`, workout: 'BAU', type: 'chest' }
  ]
});

export const units = [
  unit(1, 'Base', 'Aprenda os movimentos de cada grupo', 'chest'),
  unit(2, 'Constância', 'Repita a divisão e comece a subir a carga', 'chest'),
  unit(3, 'Progressão', 'Mais carga e o desafio de corpo todo', 'trophy')
];

export const goals = [
  { id: 'massa', short: 'Hipertrofia', title: 'Ganhar massa muscular', desc: 'Hipertrofia com progressão de carga' },
  { id: 'gordura', short: 'Emagrecimento', title: 'Perder gordura', desc: 'Mais volume e um pouco de cardio' },
  { id: 'forca', short: 'Força', title: 'Ficar mais forte', desc: 'Menos repetições, mais carga' },
  { id: 'habito', short: 'Hábito', title: 'Criar o hábito', desc: 'Começar do zero, sem pressão' }
];

export const rules = {
  secondsPerSet: 40,  // tempo médio de execução, para estimar a duração
  xpPerSet: 5,
  xpLessonBonus: 20,
  promoteTop: 5,      // sobem de liga
  demoteBottom: 2     // descem de liga
};
