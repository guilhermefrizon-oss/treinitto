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
  'agachamento-smith': ex('Agachamento no Smith', 'Quadríceps e glúteos', 20, 5,
    'Pés um pouco à frente da barra. Desça controlando até a coxa ficar paralela ao chão.'),
  'hack-machine': ex('Hack machine', 'Quadríceps e glúteos', 40, 10,
    'Costas e ombros bem apoiados. Desça devagar e suba sem travar os joelhos.'),
  'cadeira-flexora': ex('Cadeira flexora', 'Posterior de coxa', 25, 5,
    'Ajuste o rolo acima do calcanhar. Puxe até o fim e volte devagar.'),
  'panturrilha-sentado': ex('Panturrilha sentado', 'Panturrilha', 20, 5,
    'Joelhos a 90°. Suba até a ponta dos pés e segure 1 segundo.'),

  // ---------- Peito ----------
  'supino-reto': ex('Supino reto com barra', 'Peito', 30, 2.5,
    'Escápulas encaixadas no banco, pés firmes no chão. A barra desce até o meio do peito.'),
  'supino-maquina': ex('Supino na máquina', 'Peito', 30, 5,
    'Ajuste o banco para a pegada ficar na linha do peito. Empurre sem tirar as costas do encosto.'),
  'supino-inclinado-halteres': ex('Supino inclinado com halteres', 'Peito superior', 12, 2,
    'Banco a 30°. Desça os halteres até a linha do peito, cotovelos levemente para dentro.', { perSide: true }),
  'crucifixo-maquina': ex('Crucifixo na máquina (peck deck)', 'Peito', 25, 5,
    'Cotovelos levemente flexionados o tempo todo. Feche apertando o peito, volte devagar.'),
  'supino-reto-halteres': ex('Supino reto com halteres', 'Peito', 12, 2,
    'Escápulas encaixadas. Desça os halteres até a linha do peito e suba juntando no alto.', { perSide: true }),
  'flexao': ex('Flexão de braço', 'Peito', 0, 0,
    'Mãos um pouco mais abertas que os ombros, corpo em linha reta. Se precisar, apoie os joelhos.'),
  'crossover': ex('Crossover na polia', 'Peito', 10, 2.5,
    'Um pé à frente, tronco levemente inclinado. Junte as mãos na frente do quadril.'),

  // ---------- Tríceps ----------
  'triceps-polia': ex('Tríceps na polia', 'Tríceps', 20, 2.5,
    'Cotovelos colados ao corpo. Só o antebraço se mexe.'),
  'triceps-corda': ex('Tríceps corda', 'Tríceps', 15, 2.5,
    'Cotovelos colados ao corpo. No fim do movimento, abra a corda para os lados.'),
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
  'remada-maquina': ex('Remada na máquina', 'Costas', 30, 5,
    'Peito apoiado. Puxe levando os cotovelos para trás e junte as escápulas.'),
  'barra-fixa-graviton': ex('Barra fixa no graviton', 'Costas', 30, 5,
    'No graviton, quanto mais peso, mais ajuda. Puxe até o queixo passar da barra.'),
  'pulldown': ex('Pulldown na polia', 'Costas', 20, 2.5,
    'Braços quase estendidos. Leve a barra até a coxa usando as costas, não os braços.'),

  // ---------- Bíceps ----------
  'rosca-direta': ex('Rosca direta com barra', 'Bíceps', 15, 2,
    'Cotovelos parados ao lado do corpo. Sem balançar o tronco.'),
  'rosca-alternada': ex('Rosca alternada com halteres', 'Bíceps', 8, 2,
    'Gire o punho na subida (palma para cima no topo). Um braço de cada vez.', { perSide: true }),
  'rosca-polia': ex('Rosca na polia', 'Bíceps', 15, 2.5,
    'Cotovelos fixos ao lado do corpo. Suba e desça sem deixar o peso bater.'),
  'rosca-martelo': ex('Rosca martelo', 'Bíceps e antebraço', 8, 2,
    'Pegada neutra, como se segurasse um martelo. Cotovelos fixos.', { perSide: true }),

  // ---------- Ombro ----------
  'desenvolvimento-halteres': ex('Desenvolvimento com halteres', 'Ombro', 10, 2,
    'Sentado, costas apoiadas. Empurre os halteres para cima sem bater um no outro.', { perSide: true }),
  'desenvolvimento-maquina': ex('Desenvolvimento na máquina', 'Ombro', 20, 5,
    'Pegada na altura dos ombros. Empurre sem arquear a lombar.'),
  'elevacao-lateral': ex('Elevação lateral', 'Ombro', 5, 1,
    'Suba os halteres até a linha dos ombros, cotovelos levemente flexionados. Desça devagar.', { perSide: true }),
  'elevacao-lateral-polia': ex('Elevação lateral na polia', 'Ombro', 5, 2.5,
    'Um braço de cada vez. Suba até a linha do ombro, sem inclinar o tronco.'),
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

// Vídeos de execução no YouTube (ID = o que vem depois de "v="). Para trocar um vídeo, mude só o ID.
const videos = {
  'agachamento-livre': 'rM6SDUdl9fs',
  'leg-press': 'waAxlYvtCcI',
  'afundo-halteres': '6Zz_RG0EHFE',
  'cadeira-extensora': 'pJZXbaF-MCM',
  'mesa-flexora': '8Nat6GRiEoc',
  'stiff-halteres': 'XlGjQYUN4RQ',
  'panturrilha-pe': 'qWHH0We_9r0',
  'agachamento-smith': 'uCT5wfQIQpk',
  'hack-machine': 'Whp712OHPl8',
  'cadeira-flexora': 'rdZS_kgnjZs',
  'panturrilha-sentado': 'Bx6elAOgxMI',
  'supino-reto': 'WwXS2TeFmeg',
  'supino-maquina': 'qmSOsrheLEg',
  'supino-inclinado-halteres': 'G-i3jMIbDmo',
  'crucifixo-maquina': 'Slz8I1rybUY',
  'supino-reto-halteres': 'k3XrYKW3Lxs',
  'flexao': 'HaaWL7Gt4Cs',
  'crossover': 'ifwx2iuv4kA',
  'triceps-polia': 'LlJV9owrwX4',
  'triceps-corda': 'YQ6MRBeyIAE',
  'triceps-frances': '_XIrAEnCqn8',
  'triceps-banco': 'uE3GACa6nlU',
  'puxada-frente': 'BOW9my4J_ek',
  'remada-baixa': '2YebbYuuBJQ',
  'remada-curvada': 'hnchPuTZC1w',
  'remada-unilateral': 'JE3XUqMyHXo',
  'remada-maquina': 'uQNhosSt0eo',
  'barra-fixa-graviton': 'yoGQNEHGlak',
  'pulldown': '7XprSYwflfw',
  'rosca-direta': 'yopIHJ-jr3w',
  'rosca-alternada': '865ar4KPodA',
  'rosca-polia': 'Urrhqbe9Jd4',
  'rosca-martelo': 'UZCzZJ0_2jg',
  'desenvolvimento-halteres': '0uB7PH3oFVo',
  'desenvolvimento-maquina': 'Q7K6DI9R-A8',
  'elevacao-lateral': 'qDAoUOmdbi4',
  'elevacao-lateral-polia': 'CCekl3JkW3w',
  'elevacao-frontal': 'jhxLYSm_P-k',
  'crucifixo-inverso': 'qDxHMa9ykX0',
  'encolhimento': 'cZLgyI2OKcs',
  'abdominal-supra': 'UvmyzOKzWEs',
  'abdominal-maquina': '_g6RCj4cq4I',
  'elevacao-pernas': 'oq4Xb_xI618',
  'prancha': 'OnVIGDpnMow',
};
for (const [id, yt] of Object.entries(videos)) if (exercises[id]) exercises[id].youtubeId = yt;

// Exercícios parecidos para trocar na hora (máquina ocupada, incômodo, academia sem o aparelho).
export const alternatives = {
  'agachamento-livre': ['agachamento-smith', 'hack-machine', 'leg-press'],
  'agachamento-smith': ['agachamento-livre', 'hack-machine', 'leg-press'],
  'hack-machine': ['leg-press', 'agachamento-smith'],
  'leg-press': ['hack-machine', 'agachamento-smith', 'agachamento-livre'],
  'afundo-halteres': ['agachamento-smith', 'leg-press'],
  'cadeira-extensora': ['hack-machine', 'leg-press'],
  'mesa-flexora': ['cadeira-flexora', 'stiff-halteres'],
  'cadeira-flexora': ['mesa-flexora', 'stiff-halteres'],
  'stiff-halteres': ['mesa-flexora', 'cadeira-flexora'],
  'panturrilha-pe': ['panturrilha-sentado'],
  'panturrilha-sentado': ['panturrilha-pe'],
  'supino-reto': ['supino-reto-halteres', 'supino-maquina', 'flexao'],
  'supino-reto-halteres': ['supino-reto', 'supino-maquina', 'flexao'],
  'supino-maquina': ['supino-reto-halteres', 'supino-reto', 'flexao'],
  'flexao': ['supino-maquina', 'supino-reto-halteres'],
  'supino-inclinado-halteres': ['supino-reto-halteres', 'supino-maquina'],
  'crucifixo-maquina': ['crossover'],
  'crossover': ['crucifixo-maquina'],
  'triceps-polia': ['triceps-corda', 'triceps-frances'],
  'triceps-corda': ['triceps-polia', 'triceps-frances'],
  'triceps-frances': ['triceps-corda', 'triceps-polia'],
  'triceps-banco': ['triceps-corda', 'triceps-polia'],
  'puxada-frente': ['barra-fixa-graviton', 'pulldown'],
  'barra-fixa-graviton': ['puxada-frente'],
  'pulldown': ['puxada-frente'],
  'remada-baixa': ['remada-maquina', 'remada-unilateral'],
  'remada-maquina': ['remada-baixa', 'remada-unilateral'],
  'remada-curvada': ['remada-maquina', 'remada-unilateral'],
  'remada-unilateral': ['remada-baixa', 'remada-maquina'],
  'rosca-direta': ['rosca-polia', 'rosca-alternada'],
  'rosca-polia': ['rosca-direta', 'rosca-alternada'],
  'rosca-alternada': ['rosca-direta', 'rosca-polia'],
  'rosca-martelo': ['rosca-alternada', 'rosca-polia'],
  'desenvolvimento-halteres': ['desenvolvimento-maquina'],
  'desenvolvimento-maquina': ['desenvolvimento-halteres'],
  'elevacao-lateral': ['elevacao-lateral-polia'],
  'elevacao-lateral-polia': ['elevacao-lateral'],
  'abdominal-supra': ['abdominal-maquina', 'elevacao-pernas'],
  'abdominal-maquina': ['abdominal-supra', 'elevacao-pernas'],
  'elevacao-pernas': ['abdominal-supra', 'abdominal-maquina']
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

// Trilha infinita: cada unidade é uma volta completa do ABCD + um nó especial.
// As unidades são geradas sob demanda (unitAt(n)), então a trilha nunca acaba:
// depois do D vem o A da próxima unidade, com um cenário novo.
const UNIT_NAMES = [
  ['Base', 'Aprenda os movimentos de cada grupo'],
  ['Constância', 'Repita a divisão e comece a subir a carga'],
  ['Progressão', 'Mais carga e o desafio de corpo todo'],
  ['Força', 'Cargas maiores, técnica firme'],
  ['Ritmo', 'Treino virou rotina'],
  ['Resistência', 'Mais séries, menos desculpas'],
  ['Disciplina', 'Mesmo sem vontade, você vai'],
  ['Potência', 'Explosão em cada repetição'],
  ['Foco', 'Cabeça no treino'],
  ['Superação', 'Bater os próprios recordes'],
  ['Garra', 'Quando pesa, você continua'],
  ['Leggenda', 'Poucos chegam até aqui']
];

// Cenários de fundo, em rodízio pelas unidades.
export const SCENES = ['academia', 'parque', 'roma', 'praia', 'montanha'];

const cache = new Map();
export function unitAt(n) {
  if (cache.has(n)) return cache.get(n);
  const [name, desc] = UNIT_NAMES[(n - 1) % UNIT_NAMES.length];
  const lap = Math.floor((n - 1) / UNIT_NAMES.length);          // segunda volta da lista: "Base II"…
  const roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][lap] ?? ` ${lap + 1}`;
  const special = n % 3 === 0 ? 'trophy' : 'chest';              // desafio a cada 3 unidades
  const u = {
    n,
    id: `u${n}`,
    eyebrow: `UNIDADE ${n}`,
    title: name + roman,
    desc,
    scene: SCENES[(n - 1) % SCENES.length],
    lessons: [
      ...['A', 'B', 'C', 'D'].map((k) => ({ id: `u${n}-${k.toLowerCase()}`, workout: k, unit: n })),
      special === 'trophy'
        ? { id: `u${n}-desafio`, workout: 'DESAFIO', type: 'trophy', unit: n }
        : { id: `u${n}-bau`, workout: 'BAU', type: 'chest', unit: n }
    ]
  };
  cache.set(n, u);
  return u;
}

// Acha a lição pelo id ("u12-b" → unidade 12, treino B).
export function lessonById(id) {
  const m = /^u(\d+)-/.exec(id || '');
  return m ? unitAt(Number(m[1])).lessons.find((l) => l.id === id) || null : null;
}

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
