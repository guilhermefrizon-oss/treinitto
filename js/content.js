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
  'elevacao-pelvica': ex('Elevação pélvica', 'Glúteos', 30, 5,
    'Costas apoiadas no banco, barra no quadril. Suba até o corpo ficar reto e aperte o glúteo 1 segundo no alto.'),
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
    'No graviton, quanto mais peso, mais ajuda. Puxe até o queixo passar da barra.', { assisted: true }),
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
    'Cotovelos embaixo dos ombros, corpo em linha reta. Contraia abdômen e glúteos.', { unit: 's' }),

  // ---------- Cardio (minutos em vez de repetições; 'cardio' é o genérico do objetivo emagrecimento) ----------
  'cardio': ex('Cardio na esteira ou bike', 'Condicionamento', 0, 0,
    'Ritmo em que dá para falar frases curtas, mas não cantar. Termine suado, não exausto.', { unit: 'min' }),
  'esteira-caminhada': ex('Caminhada na esteira', 'Condicionamento', 0, 0,
    'Passo firme, braços soltos, sem se apoiar nas barras.', { unit: 'min' }),
  'esteira-inclinada': ex('Caminhada inclinada na esteira', 'Condicionamento', 0, 0,
    'Suba a inclinação aos poucos. Se precisar segurar nas barras, diminua.', { unit: 'min' }),
  'esteira-corrida': ex('Corrida na esteira', 'Condicionamento', 0, 0,
    'Comece caminhando e aumente a velocidade aos poucos. Passos curtos e leves.', { unit: 'min' }),
  'escada': ex('Escada', 'Condicionamento', 0, 0,
    'Pise com o pé inteiro no degrau e mantenha o tronco reto. As mãos só equilibram.', { unit: 'min' }),
  'bike-ergometrica': ex('Bicicleta ergométrica', 'Condicionamento', 0, 0,
    'Banco na altura do quadril: o joelho fica quase esticado embaixo.', { unit: 'min' }),
  'bike-horizontal': ex('Bicicleta horizontal', 'Condicionamento', 0, 0,
    'Costas no encosto e joelho levemente dobrado no ponto mais longe.', { unit: 'min' }),
  'eliptico': ex('Elíptico', 'Condicionamento', 0, 0,
    'Empurre e puxe as alças junto com as pernas, com o tronco reto.', { unit: 'min' }),
  'remo-ergometrico': ex('Remo ergométrico', 'Condicionamento', 0, 0,
    'Empurre com as pernas, incline o tronco e só depois puxe os braços. Volte na ordem contrária.', { unit: 'min' }),
  'pular-corda': ex('Pular corda', 'Condicionamento', 0, 0,
    'Saltos baixos, na ponta dos pés. Gire a corda com os punhos.', { unit: 'min' }),
  'corrida-rua': ex('Corrida na rua', 'Condicionamento', 0, 0,
    'Comece devagar e mantenha um ritmo em que dá para falar.', { unit: 'min' }),

  // ---------- Mais comuns de academia ----------
  'supino-inclinado-barra': ex('Supino inclinado com barra', 'Peito superior', 20, 2.5,
    'Banco a 30–45°. Desça a barra até o alto do peito.'),
  'supino-declinado': ex('Supino declinado com barra', 'Peito', 20, 2.5,
    'Pés presos no apoio. Desça a barra até a parte de baixo do peito.'),
  'supino-inclinado-maquina': ex('Supino inclinado na máquina', 'Peito superior', 20, 5,
    'Ajuste o banco para as mãos ficarem na altura do alto do peito.'),
  'supino-inclinado-smith': ex('Supino inclinado no Smith', 'Peito superior', 20, 2.5,
    'Banco no meio da barra. Gire os punhos para destravar e travar.'),
  'crucifixo-halteres': ex('Crucifixo com halteres', 'Peito', 8, 1,
    'Cotovelos levemente dobrados. Abra até sentir alongar o peito.', { perSide: true }),
  'crossover-baixo': ex('Crossover de baixo para cima', 'Peito superior', 10, 2.5,
    'Polias embaixo. Junte as mãos na altura do peito.'),
  'mergulho': ex('Mergulho nas paralelas', 'Peito e tríceps', 0, 0,
    'Tronco inclinado à frente. Desça até o cotovelo ficar em 90°.'),
  'puxada-triangulo': ex('Puxada com triângulo', 'Costas', 30, 5,
    'Puxe o triângulo até o alto do peito, cotovelos perto do corpo.'),
  'puxada-supinada': ex('Puxada supinada', 'Costas', 30, 5,
    'Palmas viradas para você. Puxe levando os cotovelos para baixo.'),
  'barra-fixa': ex('Barra fixa supinada', 'Costas', 0, 0,
    'Comece com os braços esticados e suba até o queixo passar da barra.'),
  'remada-cavalinho': ex('Remada cavalinho', 'Costas', 20, 5,
    'Joelhos dobrados e coluna neutra. Puxe em direção à barriga.'),
  'extensao-lombar': ex('Extensão lombar no banco', 'Posterior de coxa e glúteos', 0, 0,
    'Suba até alinhar o corpo, sem jogar além.'),
  'levantamento-terra': ex('Levantamento terra', 'Posterior de coxa e glúteos', 30, 5,
    'Barra junto das pernas e coluna neutra. Peça ajuda para aprender.'),
  'rosca-scott': ex('Rosca Scott', 'Bíceps', 10, 2.5,
    'Axilas no apoio. Não estique com tranco embaixo.'),
  'rosca-concentrada': ex('Rosca concentrada', 'Bíceps', 7, 1,
    'Cotovelo apoiado na coxa. Suba sem balançar o tronco.', { perSide: true }),
  'rosca-inclinada': ex('Rosca no banco inclinado', 'Bíceps', 6, 1,
    'Braços soltos atrás do corpo, cotovelos parados.', { perSide: true }),
  'rosca-w': ex('Rosca direta com barra W', 'Bíceps', 10, 2.5,
    'Cotovelos junto ao corpo. A barra W alivia os punhos.'),
  'rosca-maquina': ex('Rosca na máquina', 'Bíceps', 15, 5,
    'Ajuste o banco para o cotovelo alinhar com o eixo da máquina.'),
  'rosca-corda': ex('Rosca martelo na polia', 'Bíceps e antebraço', 10, 2.5,
    'Corda na polia baixa, palmas uma de frente para a outra.'),
  'triceps-maquina': ex('Tríceps na máquina', 'Tríceps', 20, 5,
    'Cotovelos apoiados e parados. Estique os braços por completo.'),
  'mergulho-maquina': ex('Mergulho na máquina', 'Tríceps', 30, 5,
    'Ombros para baixo. Empurre até esticar os braços.'),
  'triceps-unilateral': ex('Tríceps unilateral na polia', 'Tríceps', 5, 2.5,
    'Um braço de cada vez, cotovelo colado no corpo.', { perSide: true }),
  'supino-fechado': ex('Supino fechado', 'Tríceps', 20, 2.5,
    'Mãos na largura dos ombros, cotovelos perto do tronco.'),
  'agachamento-goblet': ex('Agachamento goblet', 'Quadríceps e glúteos', 10, 2,
    'Segure o peso junto ao peito e desça entre os joelhos.'),
  'agachamento-frontal': ex('Agachamento frontal', 'Quadríceps', 20, 5,
    'Barra na frente dos ombros, cotovelos altos.'),
  'passada': ex('Passada andando', 'Quadríceps e glúteos', 0, 0,
    'Passo longo e tronco reto, alternando as pernas.'),
  'flexora-em-pe': ex('Flexora em pé', 'Posterior de coxa', 10, 2.5,
    'Uma perna de cada vez, sem girar o quadril.', { perSide: true }),
  'cadeira-adutora': ex('Cadeira adutora', 'Glúteos e adutores', 25, 5,
    'Feche as pernas sem tranco e volte devagar.'),
  'panturrilha-leg-press': ex('Panturrilha no leg press', 'Panturrilha', 40, 10,
    'Só a ponta dos pés na plataforma. Deixe a trava no lugar.'),
  'coice-gluteo': ex('Coice de glúteo no solo', 'Glúteos', 0, 0,
    'Em quatro apoios, estenda a perna sem arquear a lombar.', { perSide: true }),
  'ponte-gluteo': ex('Ponte de glúteo', 'Glúteos', 0, 0,
    'Suba o quadril e aperte os glúteos por 1 segundo.'),
  'desenvolvimento-barra': ex('Desenvolvimento militar com barra', 'Ombro', 15, 2.5,
    'Abdômen firme. Suba a barra sem arquear as costas.'),
  'crucifixo-inverso-halteres': ex('Crucifixo inverso com halteres', 'Ombro posterior', 5, 1,
    'Sentado, tronco inclinado. Abra os braços para os lados.', { perSide: true }),
  'encolhimento-barra': ex('Encolhimento com barra', 'Trapézio', 30, 5,
    'Suba os ombros em direção às orelhas, sem girar.'),
  'abdominal-infra': ex('Abdominal infra', 'Abdômen', 0, 0,
    'Traga os joelhos ao peito tirando o quadril do chão.'),
  'abdominal-polia': ex('Abdominal na polia', 'Abdômen', 20, 5,
    'De joelhos, enrole o tronco para baixo com o quadril parado.'),
  'prancha-lateral': ex('Prancha lateral', 'Abdômen', 0, 0,
    'Corpo em linha reta, apoiado no antebraço.', { unit: 's', perSide: true }),
  'giro-russo': ex('Giro russo', 'Abdômen', 0, 0,
    'Gire o tronco de um lado ao outro, sem pressa.'),
  'abdominal-obliquo': ex('Abdominal oblíquo', 'Abdômen', 0, 0,
    'Leve o cotovelo na direção do joelho oposto.', { perSide: true }),
  'rosca-punho': ex('Rosca de punho', 'Bíceps e antebraço', 10, 2.5,
    'Antebraços apoiados no banco. Mova só os punhos.'),
  'supino-smith': ex('Supino reto no Smith', 'Peito', 20, 2.5,
    'Barra na linha do meio do peito. Gire os punhos para travar.'),
  'pullover-halter': ex('Pullover com halter', 'Peito', 10, 2,
    'Braços quase esticados. Leve o halter atrás da cabeça sem arquear a lombar.'),
  'flexao-inclinada': ex('Flexão inclinada', 'Peito', 0, 0,
    'Mãos num banco. Quanto mais alto o apoio, mais fácil.'),
  'crucifixo-inclinado': ex('Crucifixo inclinado com halteres', 'Peito superior', 7, 1,
    'Banco a 30°. Abra com os cotovelos levemente dobrados.', { perSide: true }),
  'remada-baixa-unilateral': ex('Remada baixa unilateral', 'Costas', 15, 2.5,
    'Puxe com um braço, sem girar o tronco.', { perSide: true }),
  'remada-smith': ex('Remada curvada no Smith', 'Costas', 20, 5,
    'Tronco inclinado e coluna neutra. Puxe até a barriga.'),
  'remada-curvada-halteres': ex('Remada curvada com halteres', 'Costas', 10, 2,
    'Joelhos dobrados. Puxe os dois halteres junto ao corpo.', { perSide: true }),
  'desenvolvimento-smith': ex('Desenvolvimento no Smith', 'Ombro', 10, 2.5,
    'Banco na vertical. Desça até a altura do queixo.'),
  'elevacao-frontal-polia': ex('Elevação frontal na polia', 'Ombro', 5, 2.5,
    'Suba até a altura dos ombros sem balançar.'),
  'crucifixo-inverso-polia': ex('Crucifixo inverso na polia', 'Ombro posterior', 5, 2.5,
    'Cabos cruzados. Abra os braços para trás.'),
  'rotacao-externa': ex('Rotação externa de ombro', 'Ombro posterior', 3, 1,
    'Carga bem leve, cotovelo parado.', { perSide: true }),
  'rosca-scott-polia': ex('Rosca Scott na polia', 'Bíceps', 10, 2.5,
    'Axilas no apoio. Desça devagar.'),
  'rosca-spider': ex('Rosca spider', 'Bíceps', 6, 1,
    'Peito apoiado no banco inclinado, braços soltos à frente.', { perSide: true }),
  'rosca-zottman': ex('Rosca Zottman', 'Bíceps e antebraço', 6, 1,
    'Suba com a palma para cima, gire e desça com ela para baixo.', { perSide: true }),
  'triceps-inverso': ex('Tríceps na polia com pegada invertida', 'Tríceps', 10, 2.5,
    'Palmas para cima, cotovelos colados no corpo.'),
  'triceps-corda-alto': ex('Tríceps francês na corda', 'Tríceps', 10, 2.5,
    'De costas para a polia, cotovelos apontados para a frente.'),
  'flexao-fechada': ex('Flexão fechada', 'Tríceps', 0, 0,
    'Mãos próximas, cotovelos junto ao corpo.'),
  'panturrilha-smith': ex('Panturrilha no Smith', 'Panturrilha', 30, 5,
    'Ponta dos pés num apoio. Suba ao máximo e segure.'),
  'agachamento-corpo': ex('Agachamento sem peso', 'Quadríceps e glúteos', 0, 0,
    'Bom para aprender o movimento. Calcanhares no chão.'),
  'agachamento-halteres': ex('Agachamento com halteres', 'Quadríceps e glúteos', 8, 2,
    'Halteres ao lado do corpo, tronco firme.', { perSide: true }),
  'afundo-parado': ex('Afundo parado', 'Quadríceps e glúteos', 0, 0,
    'Um pé à frente, outro atrás. Desça na vertical.', { perSide: true }),
  'stiff-barra': ex('Stiff com barra', 'Posterior de coxa', 20, 5,
    'Barra junto das pernas, quadril para trás, coluna neutra.'),
  'terra-sumo': ex('Levantamento terra sumô', 'Posterior de coxa e glúteos', 30, 5,
    'Pés bem afastados, pegada por dentro das pernas.'),
  'pull-through': ex('Pull through na polia', 'Glúteos', 15, 2.5,
    'Corda entre as pernas. Empurre o quadril para a frente.'),
  'ponte-unilateral': ex('Ponte de glúteo em uma perna', 'Glúteos', 0, 0,
    'Suba o quadril sem deixar cair para o lado.', { perSide: true }),
  'abdominal-bola': ex('Abdominal na bola', 'Abdômen', 0, 0,
    'Lombar apoiada na bola. Suba só os ombros.'),
  'dead-bug': ex('Inseto morto (dead bug)', 'Abdômen', 0, 0,
    'Lombar no chão. Estique braço e perna opostos.'),
  'roda-abdominal': ex('Roda abdominal', 'Abdômen', 0, 0,
    'Vá só até onde a lombar não afunde.'),
  'pallof': ex('Pallof press na polia', 'Abdômen', 10, 2.5,
    'De lado para a polia, estique os braços sem girar o tronco.', { perSide: true }),
  'escalador': ex('Escalador', 'Abdômen', 0, 0,
    'Posição de flexão, traga os joelhos ao peito alternando.')
};

Object.assign(exercises, {
  // ---------- Treino da academia (EVO) ----------
  'prancha-remada': ex('Prancha alta com remada', 'Abdômen e costas', 4, 1,
    'Prancha alta com os pés abertos. Reme um halter de cada vez sem girar o quadril.', { perSide: true }),
  'puxada-aberta': ex('Puxada frente aberta', 'Costas', 35, 5,
    'Pegada mais aberta que os ombros. Puxe a barra até a altura do peito, levando os cotovelos para baixo.'),
  'remada-apoio': ex('Remada com apoio', 'Costas', 20, 5,
    'Peito apoiado no banco. Puxe um braço de cada vez e junte a escápula no fim.', { perSide: true }),
  'remada-curvada-cross': ex('Remada curvada no cross', 'Costas', 20, 2.5,
    'Tronco inclinado, coluna neutra. Puxe a polia em direção ao umbigo.'),
  'facepull': ex('Face pull', 'Ombro posterior', 15, 2.5,
    'Corda na altura do rosto. Puxe abrindo os cotovelos para os lados e aperte as escápulas.'),
  'abdominal-declinado': ex('Abdominal supra no banco declinado', 'Abdômen', 0, 0,
    'Costas no banco declinado. Suba só o tronco, sem puxar o pescoço.'),
  'afundo-bulgaro': ex('Afundo búlgaro no Smith', 'Quadríceps e glúteos', 10, 5,
    'Pé de trás apoiado no banco. Desça com o tronco reto até o joelho de trás quase tocar o chão.', { perSide: true }),
  'pelvica-maquina': ex('Elevação pélvica na máquina', 'Glúteos', 30, 5,
    'Suba o quadril até o corpo ficar reto e aperte o glúteo 1 segundo no alto.'),
  'agachamento-sumo': ex('Agachamento sumô', 'Quadríceps e glúteos', 20, 2,
    'Pés bem abertos, pontas para fora. Desça com o tronco reto, joelhos na direção dos pés.'),
  'step-up': ex('Step-up no caixote', 'Quadríceps e glúteos', 6, 2,
    'Suba empurrando com o pé que está no caixote, sem impulso da perna de trás.', { perSide: true }),
  'rdl-smith': ex('RDL no Smith', 'Posterior de coxa e glúteos', 20, 5,
    'Joelhos levemente flexionados. Leve o quadril para trás com a barra rente às pernas.'),
  'gluteo-cross': ex('Glúteo no cross (polia)', 'Glúteos', 10, 2.5,
    'Tornozeleira na polia baixa. Estenda a perna para trás sem arquear a lombar.'),
  'cadeira-abdutora': ex('Cadeira abdutora (tronco à frente)', 'Glúteos', 30, 5,
    'Incline o tronco à frente e abra as pernas controlando a volta.'),
  'cadeira-solear': ex('Cadeira solear', 'Panturrilha', 20, 5,
    'Joelhos a 90°. Suba até a ponta dos pés e segure 1 segundo.'),
  'desenvolvimento-arnold': ex('Desenvolvimento Arnold', 'Ombro', 8, 2,
    'Comece com as palmas voltadas para você e gire enquanto sobe os halteres.', { perSide: true }),
  'elevacao-frontal-anilha': ex('Elevação frontal com anilha', 'Ombro', 5, 2.5,
    'Segure a anilha com as duas mãos e suba até a altura dos olhos, sem balançar o corpo.'),
  'remada-alta': ex('Remada alta', 'Ombro e trapézio', 15, 2.5,
    'Puxe a barra rente ao corpo até a altura do peito, cotovelos acima das mãos.'),
  'triceps-coice': ex('Tríceps coice', 'Tríceps', 4, 1,
    'Tronco inclinado e cotovelo colado ao corpo. Estenda o braço para trás.', { perSide: true }),
  'triceps-testa': ex('Tríceps testa', 'Tríceps', 15, 2.5,
    'Cotovelos apontando para o teto. Desça a barra até a testa e estenda sem abrir os cotovelos.'),
});

// Tipo de cada exercício: define repetições e descanso de acordo com o objetivo.
// compound = multiarticular (mais carga, mais descanso) · isolation = isolado · core = abdômen/peso do corpo.
const COMPOUND = ['agachamento-livre', 'leg-press', 'afundo-halteres', 'stiff-halteres', 'agachamento-smith', 'hack-machine',
  'elevacao-pelvica', 'supino-reto', 'supino-maquina', 'supino-inclinado-halteres', 'supino-reto-halteres', 'flexao',
  'puxada-frente', 'remada-baixa', 'remada-curvada', 'remada-unilateral', 'remada-maquina', 'barra-fixa-graviton',
  'desenvolvimento-halteres', 'desenvolvimento-maquina',
  'puxada-aberta', 'remada-apoio', 'remada-curvada-cross', 'afundo-bulgaro', 'pelvica-maquina', 'agachamento-sumo', 'step-up', 'rdl-smith', 'desenvolvimento-arnold',
  'supino-inclinado-barra', 'supino-declinado', 'supino-inclinado-maquina', 'supino-inclinado-smith', 'mergulho', 'puxada-triangulo', 'puxada-supinada', 'barra-fixa', 'remada-cavalinho', 'levantamento-terra', 'mergulho-maquina', 'supino-fechado', 'agachamento-goblet', 'agachamento-frontal', 'passada', 'desenvolvimento-barra',
  'supino-smith', 'flexao-inclinada', 'remada-baixa-unilateral', 'remada-smith', 'remada-curvada-halteres', 'desenvolvimento-smith', 'flexao-fechada', 'agachamento-corpo', 'agachamento-halteres', 'afundo-parado', 'stiff-barra', 'terra-sumo', 'pull-through'];
const CORE = ['abdominal-declinado', 'prancha-remada', 'abdominal-supra', 'abdominal-maquina', 'elevacao-pernas', 'prancha', 'triceps-banco',
  'abdominal-infra', 'abdominal-polia', 'prancha-lateral', 'giro-russo', 'abdominal-obliquo',
  'abdominal-bola', 'dead-bug', 'roda-abdominal', 'pallof', 'escalador'];
for (const [id, e] of Object.entries(exercises)) {
  e.kind = e.unit === 'min' ? 'cardio' : COMPOUND.includes(id) ? 'compound' : CORE.includes(id) ? 'core' : 'isolation';
}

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
  'elevacao-pelvica': 'np35bxrQqRI',
  // Treino da academia (EVO)
  'afundo-bulgaro': 'AvXzI8V6DQ4',
  'pelvica-maquina': '9UPvhCLa1IQ',
  'agachamento-sumo': 'WB_4TySrqNA',
  'step-up': '2bPG0d294yc',
  'prancha-remada': 'Fmbgs2kJZvw',
  'puxada-aberta': 'BOW9my4J_ek',
  'remada-apoio': 'vKBji0phMZw',
  'remada-curvada-cross': 'Jhxnduk-7dw',
  'facepull': 'QVO3jdjaNFg',
  'abdominal-declinado': 'zsoYzrB4iyE',
  'rdl-smith': 'ToyM79yT6AY',
  'gluteo-cross': 'a_9Ca8kXlzE',
  'cadeira-abdutora': 'FCOinIQvLnc',
  'cadeira-solear': 'rFMzndsnuUE',
  'desenvolvimento-arnold': 'Qjv_6bwRlnE',
  'elevacao-frontal-anilha': 'oNqxsWGvZBM',
  'remada-alta': 'yrYrgVF-0RM',
  'triceps-coice': 'DXGH9_WAP50',
  'triceps-testa': 'bJ-bYXxxAbc',
};
for (const [id, yt] of Object.entries(videos)) if (exercises[id]) exercises[id].youtubeId = yt;

// Fotos dos exercícios (free-exercise-db, domínio público): arquivos em assets/ex/<nome>-0.webp e -1.webp.
export const exerciseImages = {
 "esteira-caminhada": "Walking_Treadmill",
 "esteira-inclinada": "Walking_Treadmill",
 "esteira-corrida": "Running_Treadmill",
 "escada": "Stairmaster",
 "bike-ergometrica": "Bicycling_Stationary",
 "bike-horizontal": "Recumbent_Bike",
 "eliptico": "Elliptical_Trainer",
 "remo-ergometrico": "Rowing_Stationary",
 "pular-corda": "Rope_Jumping",
 "corrida-rua": "Trail_Running_Walking",
 "agachamento-livre": "Barbell_Full_Squat",
 "leg-press": "Leg_Press",
 "afundo-halteres": "Dumbbell_Lunges",
 "cadeira-extensora": "Leg_Extensions",
 "mesa-flexora": "Lying_Leg_Curls",
 "stiff-halteres": "Stiff-Legged_Dumbbell_Deadlift",
 "panturrilha-pe": "Standing_Calf_Raises",
 "agachamento-smith": "Smith_Machine_Squat",
 "hack-machine": "Hack_Squat",
 "elevacao-pelvica": "Barbell_Hip_Thrust",
 "cadeira-flexora": "Seated_Leg_Curl",
 "panturrilha-sentado": "Seated_Calf_Raise",
 "supino-reto": "Barbell_Bench_Press_-_Medium_Grip",
 "supino-maquina": "Machine_Bench_Press",
 "supino-inclinado-halteres": "Incline_Dumbbell_Press",
 "crucifixo-maquina": "Butterfly",
 "supino-reto-halteres": "Dumbbell_Bench_Press",
 "flexao": "Pushups",
 "crossover": "Cable_Crossover",
 "triceps-polia": "Triceps_Pushdown",
 "triceps-corda": "Triceps_Pushdown_-_Rope_Attachment",
 "triceps-frances": "Dumbbell_One-Arm_Triceps_Extension",
 "triceps-banco": "Bench_Dips",
 "puxada-frente": "Wide-Grip_Lat_Pulldown",
 "remada-baixa": "Seated_Cable_Rows",
 "remada-curvada": "Bent_Over_Barbell_Row",
 "remada-unilateral": "One-Arm_Dumbbell_Row",
 "remada-maquina": "Leverage_Iso_Row",
 "barra-fixa-graviton": "Pullups",
 "pulldown": "Straight-Arm_Pulldown",
 "rosca-direta": "Barbell_Curl",
 "rosca-alternada": "Dumbbell_Alternate_Bicep_Curl",
 "rosca-polia": "Standing_Biceps_Cable_Curl",
 "rosca-martelo": "Hammer_Curls",
 "desenvolvimento-halteres": "Dumbbell_Shoulder_Press",
 "desenvolvimento-maquina": "Machine_Shoulder_Military_Press",
 "elevacao-lateral": "Side_Lateral_Raise",
 "elevacao-frontal": "Front_Dumbbell_Raise",
 "crucifixo-inverso": "Reverse_Machine_Flyes",
 "encolhimento": "Dumbbell_Shrug",
 "abdominal-supra": "Crunches",
 "abdominal-maquina": "Ab_Crunch_Machine",
 "elevacao-pernas": "Hanging_Leg_Raise",
 "prancha": "Plank",
 "puxada-aberta": "Wide-Grip_Lat_Pulldown",
 "remada-apoio": "Lying_T-Bar_Row",
 "facepull": "Face_Pull",
 "abdominal-declinado": "Decline_Crunch",
 "afundo-bulgaro": "Smith_Single-Leg_Split_Squat",
 "pelvica-maquina": "Barbell_Glute_Bridge",
 "step-up": "Dumbbell_Step_Ups",
 "rdl-smith": "Smith_Machine_Stiff-Legged_Deadlift",
 "gluteo-cross": "One-Legged_Cable_Kickback",
 "cadeira-abdutora": "Thigh_Abductor",
 "cadeira-solear": "Seated_Calf_Raise",
 "desenvolvimento-arnold": "Arnold_Dumbbell_Press",
 "elevacao-frontal-anilha": "Front_Plate_Raise",
 "remada-alta": "Standing_Dumbbell_Upright_Row",
 "triceps-coice": "Tricep_Dumbbell_Kickback",
 "triceps-testa": "EZ-Bar_Skullcrusher",
 "prancha-remada": "Plank",
 "elevacao-lateral-polia": "Cable_Seated_Lateral_Raise",
 "agachamento-sumo": "Plie_Dumbbell_Squat",
 "supino-inclinado-barra": "Barbell_Incline_Bench_Press_-_Medium_Grip",
 "supino-declinado": "Decline_Barbell_Bench_Press",
 "supino-inclinado-maquina": "Leverage_Incline_Chest_Press",
 "supino-inclinado-smith": "Smith_Machine_Incline_Bench_Press",
 "crucifixo-halteres": "Dumbbell_Flyes",
 "crossover-baixo": "Low_Cable_Crossover",
 "mergulho": "Dips_-_Chest_Version",
 "puxada-triangulo": "V-Bar_Pulldown",
 "puxada-supinada": "Underhand_Cable_Pulldowns",
 "barra-fixa": "Chin-Up",
 "remada-cavalinho": "T-Bar_Row_with_Handle",
 "extensao-lombar": "Hyperextensions_Back_Extensions",
 "levantamento-terra": "Barbell_Deadlift",
 "rosca-scott": "Preacher_Curl",
 "rosca-concentrada": "Concentration_Curls",
 "rosca-inclinada": "Incline_Dumbbell_Curl",
 "rosca-w": "EZ-Bar_Curl",
 "rosca-maquina": "Machine_Preacher_Curls",
 "rosca-corda": "Cable_Hammer_Curls_-_Rope_Attachment",
 "triceps-maquina": "Machine_Triceps_Extension",
 "mergulho-maquina": "Dip_Machine",
 "triceps-unilateral": "Cable_One_Arm_Tricep_Extension",
 "supino-fechado": "Close-Grip_Barbell_Bench_Press",
 "agachamento-goblet": "Goblet_Squat",
 "agachamento-frontal": "Front_Barbell_Squat",
 "passada": "Bodyweight_Walking_Lunge",
 "flexora-em-pe": "Standing_Leg_Curl",
 "cadeira-adutora": "Thigh_Adductor",
 "panturrilha-leg-press": "Calf_Press_On_The_Leg_Press_Machine",
 "coice-gluteo": "Glute_Kickback",
 "ponte-gluteo": "Butt_Lift_Bridge",
 "desenvolvimento-barra": "Standing_Military_Press",
 "crucifixo-inverso-halteres": "Seated_Bent-Over_Rear_Delt_Raise",
 "encolhimento-barra": "Barbell_Shrug",
 "abdominal-infra": "Reverse_Crunch",
 "abdominal-polia": "Cable_Crunch",
 "prancha-lateral": "Side_Bridge",
 "giro-russo": "Russian_Twist",
 "abdominal-obliquo": "Oblique_Crunches",
 "rosca-punho": "Palms-Up_Barbell_Wrist_Curl_Over_A_Bench",
 "supino-smith": "Smith_Machine_Bench_Press",
 "pullover-halter": "Straight-Arm_Dumbbell_Pullover",
 "flexao-inclinada": "Incline_Push-Up",
 "crucifixo-inclinado": "Incline_Dumbbell_Flyes",
 "remada-baixa-unilateral": "Seated_One-arm_Cable_Pulley_Rows",
 "remada-smith": "Smith_Machine_Bent_Over_Row",
 "remada-curvada-halteres": "Bent_Over_Two-Dumbbell_Row",
 "desenvolvimento-smith": "Smith_Machine_Overhead_Shoulder_Press",
 "elevacao-frontal-polia": "Front_Cable_Raise",
 "crucifixo-inverso-polia": "Cable_Rear_Delt_Fly",
 "rotacao-externa": "External_Rotation",
 "rosca-scott-polia": "Cable_Preacher_Curl",
 "rosca-spider": "Spider_Curl",
 "rosca-zottman": "Zottman_Curl",
 "triceps-inverso": "Reverse_Grip_Triceps_Pushdown",
 "triceps-corda-alto": "Cable_Rope_Overhead_Triceps_Extension",
 "flexao-fechada": "Push-Ups_-_Close_Triceps_Position",
 "panturrilha-smith": "Smith_Machine_Calf_Raise",
 "agachamento-corpo": "Bodyweight_Squat",
 "agachamento-halteres": "Dumbbell_Squat",
 "afundo-parado": "Split_Squats",
 "stiff-barra": "Romanian_Deadlift",
 "terra-sumo": "Sumo_Deadlift",
 "pull-through": "Pull_Through",
 "ponte-unilateral": "Single_Leg_Glute_Bridge",
 "abdominal-bola": "Exercise_Ball_Crunch",
 "dead-bug": "Dead_Bug",
 "roda-abdominal": "Ab_Roller",
 "pallof": "Pallof_Press",
 "escalador": "Mountain_Climbers"
};
for (const [id, f] of Object.entries(exerciseImages)) if (exercises[id]) exercises[id].img = f;

// Exercícios parecidos para trocar na hora (máquina ocupada, incômodo, academia sem o aparelho).
export const alternatives = {
  'agachamento-livre': ['agachamento-smith', 'hack-machine', 'leg-press', 'agachamento-frontal'],
  'agachamento-smith': ['agachamento-livre', 'hack-machine', 'leg-press'],
  'hack-machine': ['leg-press', 'agachamento-smith', 'agachamento-frontal', 'agachamento-livre'],
  'leg-press': ['hack-machine', 'agachamento-smith', 'agachamento-livre', 'agachamento-goblet', 'agachamento-sumo'],
  'afundo-halteres': ['agachamento-smith', 'leg-press', 'passada', 'step-up', 'afundo-parado'],
  'cadeira-extensora': ['hack-machine', 'leg-press'],
  'mesa-flexora': ['cadeira-flexora', 'stiff-halteres', 'flexora-em-pe'],
  'cadeira-flexora': ['mesa-flexora', 'stiff-halteres', 'flexora-em-pe'],
  'stiff-halteres': ['mesa-flexora', 'cadeira-flexora', 'extensao-lombar', 'levantamento-terra', 'stiff-barra', 'rdl-smith'],
  'panturrilha-pe': ['panturrilha-sentado', 'panturrilha-leg-press', 'panturrilha-smith'],
  'panturrilha-sentado': ['panturrilha-pe', 'cadeira-solear', 'panturrilha-leg-press'],
  'supino-reto': ['supino-reto-halteres', 'supino-maquina', 'flexao', 'supino-declinado', 'supino-smith'],
  'supino-reto-halteres': ['supino-reto', 'supino-maquina', 'flexao'],
  'supino-maquina': ['supino-reto-halteres', 'supino-reto', 'flexao', 'supino-declinado', 'supino-smith'],
  'flexao': ['supino-maquina', 'supino-reto-halteres', 'flexao-inclinada', 'flexao-fechada'],
  'supino-inclinado-halteres': ['supino-reto-halteres', 'supino-maquina', 'supino-inclinado-barra', 'supino-inclinado-maquina', 'supino-inclinado-smith'],
  'crucifixo-maquina': ['crossover', 'crucifixo-halteres'],
  'crossover': ['crucifixo-maquina', 'crucifixo-halteres', 'crossover-baixo'],
  'triceps-polia': ['triceps-corda', 'triceps-frances', 'triceps-maquina', 'mergulho-maquina', 'triceps-inverso'],
  'triceps-corda': ['triceps-polia', 'triceps-frances', 'triceps-unilateral', 'triceps-corda-alto'],
  'triceps-frances': ['triceps-corda', 'triceps-polia', 'triceps-corda-alto'],
  'triceps-banco': ['triceps-corda', 'triceps-polia', 'mergulho', 'mergulho-maquina'],
  'puxada-frente': ['barra-fixa-graviton', 'pulldown', 'puxada-triangulo', 'puxada-supinada'],
  'barra-fixa-graviton': ['puxada-frente', 'barra-fixa', 'puxada-supinada'],
  'pulldown': ['puxada-frente', 'pullover-halter'],
  'remada-baixa': ['remada-maquina', 'remada-unilateral', 'remada-baixa-unilateral'],
  'remada-maquina': ['remada-baixa', 'remada-unilateral'],
  'remada-curvada': ['remada-maquina', 'remada-unilateral', 'remada-cavalinho', 'remada-apoio', 'remada-smith', 'remada-curvada-halteres'],
  'remada-unilateral': ['remada-baixa', 'remada-maquina', 'remada-baixa-unilateral'],
  'rosca-direta': ['rosca-polia', 'rosca-alternada'],
  'rosca-polia': ['rosca-direta', 'rosca-alternada'],
  'rosca-alternada': ['rosca-direta', 'rosca-polia', 'rosca-concentrada', 'rosca-inclinada'],
  'rosca-martelo': ['rosca-alternada', 'rosca-polia', 'rosca-corda', 'rosca-zottman'],
  'desenvolvimento-halteres': ['desenvolvimento-maquina', 'desenvolvimento-barra', 'desenvolvimento-smith'],
  'desenvolvimento-maquina': ['desenvolvimento-halteres', 'desenvolvimento-barra', 'desenvolvimento-smith'],
  'elevacao-lateral': ['elevacao-lateral-polia'],
  'elevacao-lateral-polia': ['elevacao-lateral'],
  'abdominal-supra': ['abdominal-maquina', 'elevacao-pernas', 'abdominal-infra', 'giro-russo', 'abdominal-obliquo', 'abdominal-bola'],
  'abdominal-maquina': ['abdominal-supra', 'elevacao-pernas', 'abdominal-polia'],
  'elevacao-pernas': ['abdominal-supra', 'abdominal-maquina', 'abdominal-infra'],
  'elevacao-pelvica': ['stiff-halteres', 'afundo-halteres'],
  'puxada-aberta': ['puxada-frente', 'pulldown'],
  'remada-apoio': ['remada-unilateral', 'remada-maquina', 'remada-cavalinho', 'remada-curvada'],
  'remada-curvada-cross': ['remada-baixa', 'remada-maquina'],
  'afundo-bulgaro': ['afundo-halteres', 'step-up'],
  'pelvica-maquina': ['elevacao-pelvica', 'gluteo-cross'],
  'agachamento-sumo': ['leg-press', 'agachamento-smith', 'agachamento-goblet'],
  'step-up': ['afundo-halteres', 'afundo-bulgaro', 'passada'],
  'rdl-smith': ['stiff-halteres', 'cadeira-flexora', 'stiff-barra'],
  'cadeira-solear': ['panturrilha-sentado'],
  'desenvolvimento-arnold': ['desenvolvimento-halteres', 'desenvolvimento-maquina'],
  'remada-alta': ['elevacao-lateral'],
  'triceps-testa': ['triceps-frances', 'triceps-corda', 'supino-fechado'],
  'triceps-coice': ['triceps-polia', 'triceps-corda'],
  'prancha-remada': ['remada-unilateral'],
  'facepull': ['crucifixo-inverso', 'crucifixo-inverso-halteres', 'crucifixo-inverso-polia'],
  'crucifixo-inverso': ['facepull', 'crucifixo-inverso-halteres', 'crucifixo-inverso-polia'],
  'abdominal-declinado': ['abdominal-supra', 'abdominal-maquina', 'elevacao-pernas'],
  'gluteo-cross': ['pelvica-maquina', 'cadeira-abdutora', 'coice-gluteo', 'ponte-gluteo', 'pull-through'],
  'cadeira-abdutora': ['gluteo-cross'],
  'elevacao-frontal-anilha': ['elevacao-lateral', 'elevacao-frontal-polia', 'elevacao-frontal'],
  'supino-inclinado-barra': ['supino-inclinado-maquina', 'supino-inclinado-smith', 'supino-inclinado-halteres'],
  'supino-inclinado-maquina': ['supino-inclinado-barra', 'supino-inclinado-smith', 'supino-inclinado-halteres'],
  'supino-inclinado-smith': ['supino-inclinado-barra', 'supino-inclinado-maquina', 'supino-inclinado-halteres'],
  'supino-declinado': ['supino-reto', 'supino-maquina'],
  'crucifixo-halteres': ['crucifixo-maquina', 'crossover', 'crucifixo-inclinado', 'crossover-baixo'],
  'crossover-baixo': ['crossover', 'crucifixo-inclinado', 'crucifixo-halteres'],
  'mergulho': ['mergulho-maquina', 'triceps-banco'],
  'mergulho-maquina': ['mergulho', 'triceps-banco', 'triceps-maquina', 'triceps-polia'],
  'puxada-triangulo': ['puxada-supinada', 'puxada-frente'],
  'puxada-supinada': ['puxada-triangulo', 'puxada-frente', 'barra-fixa', 'barra-fixa-graviton'],
  'barra-fixa': ['barra-fixa-graviton', 'puxada-supinada'],
  'remada-cavalinho': ['remada-curvada', 'remada-apoio'],
  'extensao-lombar': ['levantamento-terra', 'stiff-halteres'],
  'levantamento-terra': ['extensao-lombar', 'stiff-halteres', 'terra-sumo'],
  'rosca-scott': ['rosca-maquina', 'rosca-w', 'rosca-scott-polia'],
  'rosca-maquina': ['rosca-scott', 'rosca-w', 'rosca-scott-polia'],
  'rosca-w': ['rosca-scott', 'rosca-maquina'],
  'rosca-concentrada': ['rosca-inclinada', 'rosca-alternada', 'rosca-spider'],
  'rosca-inclinada': ['rosca-concentrada', 'rosca-alternada'],
  'rosca-corda': ['rosca-martelo'],
  'triceps-maquina': ['triceps-polia', 'mergulho-maquina'],
  'triceps-unilateral': ['triceps-corda'],
  'supino-fechado': ['triceps-testa', 'flexao-fechada'],
  'agachamento-goblet': ['leg-press', 'agachamento-sumo', 'agachamento-corpo', 'agachamento-halteres'],
  'agachamento-frontal': ['agachamento-livre', 'hack-machine'],
  'passada': ['afundo-halteres', 'step-up', 'afundo-parado'],
  'flexora-em-pe': ['mesa-flexora', 'cadeira-flexora'],
  'panturrilha-leg-press': ['panturrilha-pe', 'panturrilha-sentado', 'panturrilha-smith'],
  'coice-gluteo': ['ponte-gluteo', 'gluteo-cross'],
  'ponte-gluteo': ['coice-gluteo', 'gluteo-cross', 'pull-through', 'ponte-unilateral'],
  'desenvolvimento-barra': ['desenvolvimento-halteres', 'desenvolvimento-maquina'],
  'crucifixo-inverso-halteres': ['crucifixo-inverso', 'facepull'],
  'encolhimento-barra': ['encolhimento'],
  'encolhimento': ['encolhimento-barra'],
  'abdominal-infra': ['elevacao-pernas', 'abdominal-supra', 'escalador'],
  'abdominal-polia': ['abdominal-maquina'],
  'prancha-lateral': ['prancha', 'pallof'],
  'prancha': ['prancha-lateral', 'dead-bug', 'roda-abdominal'],
  'giro-russo': ['abdominal-obliquo', 'abdominal-supra'],
  'abdominal-obliquo': ['giro-russo', 'abdominal-supra'],
  'supino-smith': ['supino-reto', 'supino-maquina'],
  'pullover-halter': ['pulldown'],
  'flexao-inclinada': ['flexao', 'flexao-fechada'],
  'flexao-fechada': ['flexao-inclinada', 'flexao', 'supino-fechado'],
  'crucifixo-inclinado': ['crucifixo-halteres', 'crossover-baixo'],
  'remada-baixa-unilateral': ['remada-baixa', 'remada-unilateral'],
  'remada-smith': ['remada-curvada', 'remada-curvada-halteres'],
  'remada-curvada-halteres': ['remada-smith', 'remada-curvada'],
  'desenvolvimento-smith': ['desenvolvimento-maquina', 'desenvolvimento-halteres'],
  'elevacao-frontal-polia': ['elevacao-frontal', 'elevacao-frontal-anilha'],
  'elevacao-frontal': ['elevacao-frontal-polia', 'elevacao-frontal-anilha'],
  'crucifixo-inverso-polia': ['crucifixo-inverso', 'facepull'],
  'rosca-scott-polia': ['rosca-scott', 'rosca-maquina'],
  'rosca-spider': ['rosca-concentrada'],
  'rosca-zottman': ['rosca-martelo'],
  'triceps-inverso': ['triceps-polia'],
  'triceps-corda-alto': ['triceps-frances', 'triceps-corda'],
  'panturrilha-smith': ['panturrilha-pe', 'panturrilha-leg-press'],
  'agachamento-corpo': ['agachamento-goblet', 'agachamento-halteres'],
  'agachamento-halteres': ['agachamento-corpo', 'agachamento-goblet'],
  'afundo-parado': ['afundo-halteres', 'passada'],
  'stiff-barra': ['stiff-halteres', 'rdl-smith'],
  'terra-sumo': ['levantamento-terra'],
  'pull-through': ['gluteo-cross', 'ponte-gluteo'],
  'ponte-unilateral': ['ponte-gluteo'],
  'abdominal-bola': ['abdominal-supra'],
  'dead-bug': ['prancha'],
  'roda-abdominal': ['prancha'],
  'pallof': ['prancha-lateral'],
  'escalador': ['abdominal-infra']
};

// Treino da academia (ficha EVO): séries, repetições, descanso e observações exatamente como foram passados.
// reps: '8-10' (faixa), '15/12/10' (uma por série) ou número. rest em segundos ("1 a 2" min = 90 s; sem intervalo = 60 s).
const ev = (...items) => items.map(([id, sets, reps, rest, note]) => {
  const r = String(reps);
  const perSet = r.includes('/') ? r.split('/').map(Number) : null;
  const [repMin, repMax] = perSet ? [Math.min(...perSet), Math.max(...perSet)] : r.includes('-') ? r.split('-').map(Number) : [Number(r), Number(r)];
  return { id, sets, custom: { repMin, repMax, rest, ...(perSet ? { perSet } : {}), ...(note ? { note } : {}) } };
});

// [id do exercício, séries, (opcional) repetições/segundos fixos — só para core]
// As repetições e o descanso vêm do objetivo da pessoa (ver GOAL_RX e prescribe()).
const w = (...items) => items.map(([id, sets, fixed]) => ({ id, sets, ...(fixed ? { fixed } : {}) }));

export const levels = [
  { id: 'leve', name: 'Leve', desc: 'Máquinas e menos volume. Bom para começar ou dia corrido.' },
  { id: 'normal', name: 'Normal', desc: 'O treino completo do dia.' },
  { id: 'puxado', name: 'Puxado', desc: 'Mais volume, até ~20 séries. Para quem já tem base.' }
];

// Volume por sessão: Leve ~12–15 séries · Normal ~16–19 · Puxado ~20–21 (acima disso o ganho cai e o cansaço sobe).
// Cada músculo grande recebe ~9–12 séries por semana já no Leve/Normal.
export const workouts = {
  A: {
    ico: 'leg', letter: 'A', title: 'Pernas', name: 'Treino A · Pernas', short: 'A · Pernas', muscles: 'Quadríceps, posterior, glúteos e panturrilha',
    leve: w(['leg-press', 3], ['elevacao-pelvica', 3], ['cadeira-extensora', 3], ['mesa-flexora', 3], ['panturrilha-pe', 3]),
    normal: w(['agachamento-livre', 3], ['leg-press', 3], ['elevacao-pelvica', 3], ['cadeira-extensora', 3], ['mesa-flexora', 3], ['panturrilha-pe', 3]),
    puxado: w(['agachamento-livre', 3], ['leg-press', 3], ['elevacao-pelvica', 3], ['stiff-halteres', 3], ['cadeira-extensora', 3], ['mesa-flexora', 3], ['panturrilha-pe', 3])
  },
  B: {
    ico: 'barbell', letter: 'B', title: 'Peito e tríceps', name: 'Treino B · Peito e tríceps', short: 'B · Peito e tríceps', muscles: 'Peito, tríceps e um pouco de ombro',
    leve: w(['supino-maquina', 3], ['supino-inclinado-halteres', 3], ['crucifixo-maquina', 3], ['triceps-polia', 3]),
    normal: w(['supino-reto', 4], ['supino-inclinado-halteres', 3], ['crucifixo-maquina', 3], ['triceps-polia', 3], ['triceps-frances', 3]),
    puxado: w(['supino-reto', 4], ['supino-inclinado-halteres', 4], ['crossover', 3], ['crucifixo-maquina', 3], ['triceps-polia', 3], ['triceps-frances', 3])
  },
  C: {
    ico: 'bicep', letter: 'C', title: 'Costas e bíceps', name: 'Treino C · Costas e bíceps', short: 'C · Costas e bíceps', muscles: 'Dorsais, meio das costas, bíceps e antebraço',
    leve: w(['puxada-frente', 3], ['remada-baixa', 3], ['remada-maquina', 3], ['rosca-direta', 3]),
    normal: w(['puxada-frente', 4], ['remada-baixa', 3], ['remada-unilateral', 3], ['rosca-direta', 3], ['rosca-martelo', 3]),
    puxado: w(['puxada-frente', 4], ['remada-curvada', 4], ['remada-baixa', 3], ['pulldown', 3], ['rosca-direta', 3], ['rosca-martelo', 3])
  },
  D: {
    ico: 'shoulder', letter: 'D', title: 'Ombro e abdômen', name: 'Treino D · Ombro e abdômen', short: 'D · Ombro e abdômen', muscles: 'Ombros, trapézio e core',
    leve: w(['desenvolvimento-maquina', 3], ['elevacao-lateral', 3], ['crucifixo-inverso', 3], ['abdominal-supra', 3], ['prancha', 3, 30]),
    normal: w(['desenvolvimento-halteres', 3], ['elevacao-lateral', 4], ['crucifixo-inverso', 3], ['encolhimento', 3], ['abdominal-supra', 3], ['prancha', 3, 30]),
    puxado: w(['desenvolvimento-halteres', 4], ['elevacao-lateral', 4], ['crucifixo-inverso', 3], ['encolhimento', 3], ['abdominal-maquina', 3], ['elevacao-pernas', 3])
  },
  // ---------- Corpo todo (2–3 dias por semana): cada músculo ~2–3x por semana ----------
  FA: {
    ico: 'squat', letter: 'A', title: 'Corpo todo', name: 'Corpo todo A', short: 'Corpo todo A', muscles: 'Pernas, peito, costas e ombro',
    leve: w(['leg-press', 3], ['supino-maquina', 3], ['puxada-frente', 3], ['elevacao-lateral', 2], ['abdominal-supra', 2]),
    normal: w(['agachamento-livre', 3], ['supino-reto', 3], ['puxada-frente', 3], ['mesa-flexora', 2], ['elevacao-lateral', 3], ['triceps-polia', 2]),
    puxado: w(['agachamento-livre', 4], ['supino-reto', 4], ['puxada-frente', 3], ['mesa-flexora', 3], ['elevacao-lateral', 3], ['triceps-polia', 3])
  },
  FB: {
    ico: 'back', letter: 'B', title: 'Corpo todo', name: 'Corpo todo B', short: 'Corpo todo B', muscles: 'Posterior, costas, ombro e peito superior',
    leve: w(['leg-press', 3], ['remada-baixa', 3], ['desenvolvimento-maquina', 3], ['crucifixo-maquina', 2], ['rosca-direta', 2]),
    normal: w(['stiff-halteres', 3], ['leg-press', 3], ['remada-baixa', 3], ['desenvolvimento-halteres', 3], ['supino-inclinado-halteres', 3], ['rosca-direta', 2]),
    puxado: w(['stiff-halteres', 3], ['leg-press', 4], ['remada-curvada', 4], ['desenvolvimento-halteres', 3], ['supino-inclinado-halteres', 3], ['rosca-direta', 3])
  },
  FC: {
    ico: 'body', letter: 'C', title: 'Corpo todo', name: 'Corpo todo C', short: 'Corpo todo C', muscles: 'Glúteos, pernas, peito, costas e braços',
    leve: w(['cadeira-extensora', 3], ['mesa-flexora', 3], ['supino-maquina', 3], ['remada-maquina', 3], ['elevacao-lateral', 2]),
    normal: w(['elevacao-pelvica', 3], ['afundo-halteres', 3], ['supino-reto-halteres', 3], ['remada-unilateral', 3], ['elevacao-lateral', 3], ['rosca-martelo', 2], ['triceps-frances', 2]),
    puxado: w(['elevacao-pelvica', 4], ['afundo-halteres', 3], ['supino-reto-halteres', 4], ['remada-unilateral', 3], ['elevacao-lateral', 3], ['triceps-frances', 3])
  },

  // ---------- Superior / Inferior (4 dias): cada músculo 2x por semana ----------
  SA: {
    ico: 'bicep', letter: 'SA', title: 'Superior', name: 'Superior A', short: 'Superior A', muscles: 'Peito, costas, ombro e braços',
    leve: w(['supino-maquina', 3], ['puxada-frente', 3], ['desenvolvimento-maquina', 2], ['remada-baixa', 3], ['rosca-direta', 2]),
    normal: w(['supino-reto', 3], ['puxada-frente', 3], ['desenvolvimento-halteres', 3], ['remada-baixa', 3], ['elevacao-lateral', 3], ['triceps-polia', 2], ['rosca-direta', 2]),
    puxado: w(['supino-reto', 4], ['puxada-frente', 4], ['desenvolvimento-halteres', 3], ['remada-baixa', 3], ['elevacao-lateral', 3], ['triceps-polia', 2], ['rosca-direta', 2])
  },
  IA: {
    ico: 'leg', letter: 'IA', title: 'Inferior', name: 'Inferior A', short: 'Inferior A', muscles: 'Quadríceps, posterior, panturrilha e abdômen',
    leve: w(['leg-press', 3], ['cadeira-extensora', 3], ['mesa-flexora', 3], ['panturrilha-pe', 3], ['abdominal-supra', 2]),
    normal: w(['agachamento-livre', 3], ['leg-press', 3], ['mesa-flexora', 3], ['cadeira-extensora', 3], ['panturrilha-pe', 3], ['abdominal-supra', 3]),
    puxado: w(['agachamento-livre', 4], ['leg-press', 3], ['stiff-halteres', 3], ['cadeira-extensora', 3], ['mesa-flexora', 3], ['panturrilha-pe', 3])
  },
  SB: {
    ico: 'barbell', letter: 'SB', title: 'Superior', name: 'Superior B', short: 'Superior B', muscles: 'Peito superior, costas, ombros e braços',
    leve: w(['supino-inclinado-halteres', 3], ['remada-maquina', 3], ['elevacao-lateral', 3], ['crucifixo-maquina', 2], ['triceps-corda', 2]),
    normal: w(['supino-inclinado-halteres', 3], ['remada-unilateral', 3], ['crucifixo-maquina', 3], ['crucifixo-inverso', 3], ['elevacao-lateral', 3], ['rosca-martelo', 2], ['triceps-frances', 2]),
    puxado: w(['supino-inclinado-halteres', 4], ['remada-curvada', 4], ['crossover', 3], ['crucifixo-inverso', 3], ['elevacao-lateral', 3], ['rosca-martelo', 2], ['triceps-frances', 2])
  },
  IB: {
    ico: 'glute', letter: 'IB', title: 'Inferior', name: 'Inferior B', short: 'Inferior B', muscles: 'Glúteos, posterior, quadríceps e core',
    leve: w(['elevacao-pelvica', 3], ['leg-press', 3], ['cadeira-flexora', 3], ['panturrilha-sentado', 3], ['prancha', 2, 30]),
    normal: w(['stiff-halteres', 3], ['elevacao-pelvica', 3], ['afundo-halteres', 3], ['cadeira-flexora', 3], ['panturrilha-sentado', 3], ['prancha', 3, 30]),
    puxado: w(['stiff-halteres', 4], ['elevacao-pelvica', 4], ['afundo-halteres', 3], ['hack-machine', 3], ['cadeira-flexora', 3], ['panturrilha-sentado', 3])
  },

  // ---------- Treino da academia (EVO), 4 dias ----------
  EA: {
    ico: 'leg', letter: 'A', title: 'Quadríceps', name: 'Treino A · Quadríceps', short: 'A · Quadríceps', muscles: 'Quadríceps, glúteos e pernas', fixed: true,
    normal: ev(['afundo-bulgaro', 2, 10, 60, 'No Smith. 10 repetições em cada perna.'],
      ['pelvica-maquina', 3, '8-10', 90],
      ['agachamento-sumo', 3, '15/12/10', 90, 'Aumente a carga a cada série.'],
      ['cadeira-extensora', 3, '8-10', 90, '2 drops na última série.'],
      ['step-up', 3, '8-10', 90, 'No cross (polia).'])
  },
  EB: {
    ico: 'back', letter: 'B', title: 'Costas e bíceps', name: 'Treino B · Costas e bíceps', short: 'B · Costas e bíceps', muscles: 'Costas, bíceps e abdômen', fixed: true,
    normal: ev(['prancha-remada', 2, 10, 60, '10 repetições de cada lado.'],
      ['puxada-aberta', 3, '8-10', 90, '+ Rosca martelo, 10 reps (bi-set).'],
      ['remada-apoio', 3, '8-10', 90, 'Unilateral.'],
      ['remada-curvada-cross', 3, '8-10', 90, '+ Rosca direta, 10 reps (bi-set).'],
      ['facepull', 3, '8-10', 90, '+ Crucifixo invertido com halteres, 10 reps (bi-set).'],
      ['crucifixo-inverso', 3, '8-10', 90, 'Drop na última série.'],
      ['abdominal-declinado', 2, 15, 60, '+ Abdominal infra no banco declinado, 10 reps (bi-set).'])
  },
  EC: {
    ico: 'glute', letter: 'C', title: 'Posterior', name: 'Treino C · Posterior', short: 'C · Posterior', muscles: 'Posterior de coxa, glúteos e panturrilha', fixed: true,
    normal: ev(['rdl-smith', 3, '15/12/10', 60, 'Aumente a carga a cada série.'],
      ['cadeira-flexora', 3, '8-10', 90, 'Pico de contração: segure 1 s a cada repetição.'],
      ['leg-press', 3, '8-10', 90],
      ['gluteo-cross', 3, '8-10', 90, '+ Abdução de quadril, 10 reps (bi-set).'],
      ['cadeira-abdutora', 3, '8-10', 90, '+ 10 movimentos com o tronco declinado.'],
      ['cadeira-solear', 2, 20, 60])
  },
  ED: {
    ico: 'shoulder', letter: 'D', title: 'Superiores', name: 'Treino D · Superiores', short: 'D · Superiores', muscles: 'Ombros, tríceps e abdômen', fixed: true,
    normal: ev(['desenvolvimento-arnold', 3, '15/12/10', 90, 'Aumente a carga a cada série.'],
      ['elevacao-lateral', 3, '15/12/10', 90, 'Aumente a carga a cada série.'],
      ['elevacao-frontal-anilha', 3, 15, 90, 'Isometria de 5 s a cada 5 repetições.'],
      ['remada-alta', 3, 15, 90, 'Drop na última série.'],
      ['triceps-coice', 3, '8-10', 90, '+ Tríceps francês, 10 reps (bi-set).'],
      ['triceps-testa', 3, '8-10', 90, '+ Tríceps fechado, 10 reps (bi-set).'],
      ['abdominal-declinado', 2, 15, 60])
  },

  // Baú bônus: treino curto de core, entre uma volta do ABCD e outra.
  BAU: {
    letter: '+', title: 'Baú bônus · Core', name: 'Baú bônus · Core', short: 'Baú bônus', muscles: 'Abdômen e estabilidade',
    leve: w(['abdominal-supra', 2], ['prancha', 2, 30]),
    normal: w(['abdominal-supra', 3], ['elevacao-pernas', 3], ['prancha', 3, 30]),
    puxado: w(['abdominal-maquina', 3], ['elevacao-pernas', 3], ['abdominal-supra', 3], ['prancha', 3, 45])
  },
  // Desafio: saiu da trilha. Fica aqui para quem já fez ou estava fazendo um.
  DESAFIO: {
    letter: '★', title: 'Desafio · Corpo todo', name: 'Desafio · Corpo todo', short: 'Desafio', muscles: 'Um exercício principal de cada grupo',
    leve: w(['leg-press', 3], ['supino-maquina', 3], ['puxada-frente', 3], ['desenvolvimento-maquina', 3]),
    normal: w(['agachamento-livre', 3], ['supino-reto', 3], ['remada-baixa', 3], ['desenvolvimento-halteres', 3], ['rosca-direta', 3], ['triceps-polia', 3]),
    puxado: w(['agachamento-livre', 4], ['supino-reto', 4], ['remada-curvada', 4], ['desenvolvimento-halteres', 3], ['stiff-halteres', 3], ['elevacao-pelvica', 3])
  }
};

// ---------- Prescrição por objetivo ----------
// reps = [mín, máx] (faixa) · rest = descanso em segundos · por tipo de exercício.
for (const wk of Object.values(workouts)) if (wk.fixed) { wk.leve = wk.normal; wk.puxado = wk.normal; }

export const GOAL_RX = {
  massa: {
    compound: { reps: [8, 12], rest: 120 }, isolation: { reps: [10, 15], rest: 75 }, core: { reps: [12, 20], rest: 45 }
  },
  forca: {
    compound: { reps: [4, 6], rest: 180, sets: +1, maxSets: 5 }, isolation: { reps: [8, 12], rest: 90, sets: -1, minSets: 2 }, core: { reps: [10, 15], rest: 60 }
  },
  gordura: {
    compound: { reps: [10, 15], rest: 75 }, isolation: { reps: [12, 15], rest: 45 }, core: { reps: [15, 20], rest: 30 },
    cardio: { leve: 10, normal: 15, puxado: 20 }
  },
  habito: {
    compound: { reps: [10, 12], rest: 90, maxSets: 3 }, isolation: { reps: [12, 15], rest: 60, maxSets: 3 }, core: { reps: [12, 15], rest: 45, maxSets: 3 },
    maxExercises: 5
  }
};

// Monta o treino do dia já personalizado: séries, faixa de repetições e descanso de cada exercício.
export function prescribe(plan, goalId = 'massa', levelId = 'normal') {
  const rx = GOAL_RX[goalId] || GOAL_RX.massa;
  // "custom" = séries e repetições já definidas (ficha da academia). "own" = escolhido pela pessoa:
  // as séries ficam como estão e o treino não é cortado nem ganha cardio.
  const chosen = plan.some((it) => it.custom || it.own);
  let items = plan.map((it) => {
    if (it.custom) return { id: it.id, sets: it.sets, ...it.custom, custom: true };
    if (exercises[it.id].kind === 'cardio') return { id: it.id, sets: 1, repMin: 15, repMax: 15, rest: 0 };
    const e = exercises[it.id];
    const r = rx[e.kind] || rx.isolation;
    let sets = it.sets + (it.own ? 0 : r.sets || 0);
    if (r.maxSets && !it.own) sets = Math.min(sets, r.maxSets);
    if (r.minSets && !it.own) sets = Math.max(sets, r.minSets);
    const timed = e.unit === 's';
    // Prancha/tempo: segundos fixos (mais 15 s no emagrecimento). Demais: faixa do objetivo.
    const [repMin, repMax] = timed ? [it.fixed || 30, (it.fixed || 30) + (goalId === 'gordura' ? 15 : 0)] : r.reps;
    return { id: it.id, sets, repMin, repMax, rest: r.rest };
  });
  if (chosen) return items;
  if (rx.maxExercises) items = items.slice(0, rx.maxExercises);
  if (rx.cardio) items.push({ id: 'cardio', sets: 1, repMin: rx.cardio[levelId], repMax: rx.cardio[levelId], rest: 0 });
  return items;
}

// Trilha infinita: cada unidade é uma volta completa do ABCD + um nó especial.
// As unidades são geradas sob demanda (unitAt(n)), então a trilha nunca acaba:
// depois do D vem o A da próxima unidade.
const UNIT_NAMES = [
  ['Base', 'Aprenda os movimentos de cada grupo'],
  ['Constância', 'Repita a divisão e comece a subir a carga'],
  ['Progressão', 'Mais carga, com a mesma técnica'],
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

// ---------- Divisões de treino (conforme os dias por semana) ----------
// Cada divisão define a sequência de treinos de uma unidade (key = sufixo do id da lição).
export const SPLITS = {
  fb2: { name: 'Corpo todo A/B', desc: 'Cada músculo 2x por semana', seq: [['fa', 'FA'], ['fb', 'FB'], ['fa2', 'FA'], ['fb2', 'FB']] },
  fb3: { name: 'Corpo todo A/B/C', desc: 'Cada músculo 3x por semana', seq: [['fa', 'FA'], ['fb', 'FB'], ['fc', 'FC']] },
  ul: { name: 'Superior / Inferior', desc: 'Cada músculo 2x por semana', seq: [['sa', 'SA'], ['ia', 'IA'], ['sb', 'SB'], ['ib', 'IB']] },
  evo: { name: 'Treino EVO', desc: 'A quadríceps · B costas e bíceps · C posterior · D superiores', seq: [['ea', 'EA'], ['eb', 'EB'], ['ec', 'EC'], ['ed', 'ED']] },
  abcd: { name: 'ABCD', desc: 'Um grupo por dia, mais volume por treino', seq: [['a', 'A'], ['b', 'B'], ['c', 'C'], ['d', 'D']] }
};
export const splitForDays = (n) => (n <= 2 ? 'fb2' : n === 3 ? 'fb3' : n === 4 ? 'ul' : 'abcd');

// Qual divisão vale para a unidade n (a pessoa pode ter mudado os dias no meio do caminho).
export function splitAt(profile, n) {
  const list = profile?.splits?.length ? profile.splits : [{ from: 1, split: 'abcd' }];
  return list.reduce((cur, e) => (n >= e.from ? e.split : cur), list[0].split);
}

// Ordem escolhida pela pessoa para os treinos da semana (a partir de uma semana). Sem ela, vale a ordem padrão da divisão.
export function orderAt(profile, n, split) {
  const list = (profile?.orders || []).filter((e) => e.split === split && n >= e.from).sort((a, b) => a.from - b.from);
  return list.length ? list[list.length - 1].keys : null;
}

// Sequência da divisão na ordem pedida (chaves que faltarem ou sobrarem são ignoradas/acrescentadas no fim).
export function orderedSeq(split, order) {
  const base = (SPLITS[split] || SPLITS.abcd).seq;
  if (!order?.length) return base;
  const byKey = new Map(base.map((e) => [e[0], e]));
  const out = order.filter((k) => byKey.has(k)).map((k) => byKey.get(k));
  base.forEach((e) => { if (!out.includes(e)) out.push(e); });
  return out;
}

const cache = new Map();
export const clearUnits = () => cache.clear();
export function unitAt(n, split = 'abcd', order = null) {
  const key = `${split}:${n}:${order ? order.join(',') : ''}`;
  if (cache.has(key)) return cache.get(key);
  const [name, desc] = UNIT_NAMES[(n - 1) % UNIT_NAMES.length];
  const lap = Math.floor((n - 1) / UNIT_NAMES.length);          // segunda volta da lista: "Base II"…
  const roman = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][lap] ?? ` ${lap + 1}`;
  const seq = orderedSeq(split, order);
  const u = {
    n,
    split,
    id: `u${n}`,
    eyebrow: `SEMANA ${n}`,
    title: name + roman,
    desc,
    lessons: [
      ...seq.map(([k, wk]) => ({ id: `u${n}-${k}`, workout: wk, unit: n })),
      ...(n % 3 === 0 ? [] : [{ id: `u${n}-bau`, workout: 'BAU', type: 'chest', unit: n }])
    ]
  };
  cache.set(key, u);
  return u;
}

// Acha a lição pelo id ("u12-sb" → unidade 12, Superior B). splitOf(n) diz a divisão daquela unidade.
export function lessonById(id, splitOf = () => 'abcd', orderOf = () => null) {
  const m = /^u(\d+)-/.exec(id || '');
  if (!m) return null;
  const n = Number(m[1]);
  if (id === `u${n}-desafio`) return { id, workout: 'DESAFIO', type: 'trophy', unit: n };
  const found = unitAt(n, splitOf(n), orderOf(n, splitOf(n))).lessons.find((l) => l.id === id);
  if (found) return found;
  // Segurança: lição de outra divisão (ex.: treino salvo antes de mudar os dias).
  for (const sp of Object.keys(SPLITS)) {
    const l = unitAt(n, sp).lessons.find((x) => x.id === id);
    if (l) return l;
  }
  return null;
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
